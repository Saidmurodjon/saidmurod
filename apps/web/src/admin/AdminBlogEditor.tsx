// Blog yozuvini yaratish va tahrirlash (/admin/blog/:id, "new" = yangi).
// Asosiy qoida: yozilgan matn yo'qolmasligi kerak - brauzerda zaxira, 401'da joyida login.
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CATEGORIES, imageProblem, request, uploadImage, ApiError, type Post, type PostStatus } from "./blog/api";
import { readDraft, removeDraft, writeDraft, type PostFields, type StoredDraft } from "./blog/draft";
import { LoginPanel } from "./blog/LoginPanel";

const RichTextEditor = lazy(() => import("./blog/RichTextEditor"));

const EMPTY: PostFields = { title: "", category: "", coverImage: "", content: "<p></p>" };
const AUTOSAVE_MS = 600;

const fieldClass =
  "w-full rounded-xl border border-line-soft bg-bg px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-accent";
const primaryClass = "rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-50";
const secondaryClass = "rounded-full border border-line-soft px-4 py-2 text-sm text-ink hover:border-accent hover:text-accent disabled:opacity-50";

const toFields = (post: Post): PostFields => ({
  title: post.title,
  category: post.category ?? "",
  coverImage: post.coverImage ?? "",
  content: post.content,
});

const isSame = (a: PostFields, b: PostFields) =>
  a.title === b.title && a.category === b.category && a.coverImage === b.coverImage && a.content === b.content;

// Faqat o'zgargan maydonlar yuboriladi: sarlavha tahriri eski matnni qayta formatlab yubormasin.
function changedFields(fields: PostFields, base: PostFields) {
  return {
    ...(fields.title !== base.title ? { title: fields.title.trim() } : {}),
    ...(fields.category !== base.category ? { category: fields.category || null } : {}),
    ...(fields.coverImage !== base.coverImage ? { coverImage: fields.coverImage || null } : {}),
    ...(fields.content !== base.content ? { content: fields.content } : {}),
  };
}

// Tahrirlagich tanimaydigan elementlar saqlashda jimgina yo'qoladi - oldindan ogohlantirish kerak.
function losesContent(before: string, after: string) {
  const shape = (html: string) => {
    const body = new DOMParser().parseFromString(html, "text/html").body;
    const counts = ["img", "a", "table", "iframe", "video", "figure", "sup", "sub", "mark", "[style]"].map(
      (selector) => body.querySelectorAll(selector).length,
    );
    return { text: (body.textContent ?? "").replace(/\s+/g, ""), counts };
  };
  const a = shape(before);
  const b = shape(after);
  return a.text !== b.text || a.counts.some((n, i) => b.counts[i] < n);
}

// Route ":id" bo'yicha bitta komponent: yangi yozuv saqlangach u qayta o'rnatilmasdan davom etadi.
export function AdminBlogEditor() {
  const { id = "new" } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState<Post | null>(null);
  const [fields, setFields] = useState<PostFields | null>(null);
  const [base, setBase] = useState<PostFields>(EMPTY);
  const [offer, setOffer] = useState<StoredDraft | null>(null);
  const [session, setSession] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState<PostStatus | "update" | null>(null);
  const [imageBusy, setImageBusy] = useState(false);
  const [coverBusy, setCoverBusy] = useState(false);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [lossy, setLossy] = useState(false);
  const [backupFailed, setBackupFailed] = useState(false);

  const dirty = fields !== null && !isSame(fields, base);
  const loadedId = useRef<string | null>(null);
  // Taymer va "beforeunload" har doim eng so'nggi qiymatni ko'rishi uchun ref.
  const latest = useRef({ fields, base, dirty });
  latest.current = { fields, base, dirty };
  const login = useRef<{ promise: Promise<void>; resolve: () => void; reject: () => void } | null>(null);

  // 401 bo'lsa login so'raydi va so'rovni takrorlaydi; bir nechta so'rov bitta formani kutadi.
  const withAuth = useCallback(async function retry<T>(run: () => Promise<T>): Promise<T> {
    try {
      return await run();
    } catch (err) {
      if (!(err instanceof ApiError) || err.status !== 401) throw err;
      if (!login.current) {
        let resolve = () => {};
        let reject = () => {};
        const promise = new Promise<void>((ok, fail) => {
          resolve = ok;
          reject = () => fail(new Error("Not logged in, so nothing was sent. Your text is still here."));
        });
        login.current = { promise, resolve, reject };
        setNeedsLogin(true);
      }
      await login.current.promise;
      return retry(run);
    }
  }, []);

  function finishLogin(success: boolean) {
    const pending = login.current;
    login.current = null;
    setNeedsLogin(false);
    if (success) pending?.resolve();
    else pending?.reject();
  }

  // Server holatini (yoki yangi bo'sh yozuvni) ochadi; zaxira farq qilsa tiklashni taklif etadi.
  const open = useCallback((key: string, loaded: Post | null) => {
    const server = loaded ? toFields(loaded) : EMPTY;
    const stored = readDraft(key);
    // Bo'sh content = "matnga tegilmagan": serverdagi asl HTML olinadi (persist'ga qarang).
    const draft = stored && { ...stored, content: stored.content || server.content };
    loadedId.current = key;
    setPost(loaded);
    setBase(server);
    setFields(server);
    setOffer(draft && !isSame(draft, server) ? draft : null);
    setSession((n) => n + 1);
  }, []);

  useEffect(() => {
    if (loadedId.current === id) return;
    loadedId.current = null;
    setFields(null);
    setLoadError(null);
    if (id === "new") return open(id, null);
    let cancelled = false;
    withAuth(() => request<Post>(`/api/admin/blog/${encodeURIComponent(id)}`))
      .then((loaded) => !cancelled && open(id, loaded))
      .catch((err: unknown) => !cancelled && setLoadError(err instanceof Error ? err.message : "Could not load the post"));
    return () => {
      cancelled = true;
    };
  }, [id, open, withAuth]);

  // Zaxirani yozadi yoki keraksizini o'chiradi. Tiklash taklifi ochiq turganda tegilmaydi.
  const offerRef = useRef(offer);
  offerRef.current = offer;
  const persist = useCallback(() => {
    const key = loadedId.current;
    const { fields: current, base: saved, dirty: changed } = latest.current;
    if (!key || !current || offerRef.current) return;
    // Tegilmagan matn zaxiraga olinmaydi, aks holda tiklash uni normallashtirilgan nusxa bilan almashtirardi.
    const content = current.content === saved.content ? "" : current.content;
    if (changed) setBackupFailed(!writeDraft(key, { ...current, content }));
    else removeDraft(key);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(persist, AUTOSAVE_MS);
    return () => window.clearTimeout(timer);
  }, [fields, base, offer, persist]);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      persist();
      if (latest.current.dirty) event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    // Sidebar orqali chiqib ketilganda taymer ulgurmasligi mumkin, shuning uchun unmount'da ham yoziladi.
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      persist();
    };
  }, [persist]);

  const update = useCallback((patch: Partial<PostFields>) => {
    setNotice(null);
    setFields((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  // Tiptap'ning normallashtirgan ko'rinishi taqqoslash asosi bo'ladi, aks holda ochishning o'zi "o'zgarish" sanalardi.
  const handleReady = useCallback(
    (html: string) => {
      const current = latest.current.fields;
      if (!current || current.content !== base.content) return;
      setLossy(losesContent(base.content, html));
      setBase({ ...base, content: html });
      setFields({ ...current, content: html });
    },
    [base],
  );
  const handleContent = useCallback((content: string) => update({ content }), [update]);

  async function save(status?: PostStatus) {
    const sent = latest.current.fields;
    if (!sent) return;
    setError(null);
    setNotice(null);
    if (!sent.title.trim()) return setError("Add a title first.");
    const hasText = /<(img|hr)\b/.test(sent.content) || sent.content.replace(/<[^>]*>/g, "").trim() !== "";
    if ((status === "published" || post?.status === "published") && !hasText) return setError("Add some text before publishing.");

    setSaving(status ?? "update");
    try {
      const saved = await withAuth(() =>
        post
          ? request<Post>(`/api/admin/blog/${post.id}`, "PATCH", { ...changedFields(sent, base), ...(status ? { status } : {}) })
          : request<Post>("/api/admin/blog", "POST", {
              title: sent.title.trim(),
              content: sent.content,
              category: sent.category || null,
              coverImage: sent.coverImage || null,
              status: status ?? "draft",
            }),
      );
      const key = String(saved.id);
      // So'rov ketayotganda yozishda davom etilgan bo'lsa, o'sha o'zgarishlar "saqlanmagan" bo'lib qoladi.
      const now = latest.current.fields ?? sent;
      const stored: PostFields = { ...sent, title: saved.title };
      const next = isSame(now, sent) ? stored : now;
      if (loadedId.current) removeDraft(loadedId.current);
      latest.current = { fields: next, base: stored, dirty: !isSame(next, stored) };
      if (!post) {
        loadedId.current = key;
        navigate(`/admin/blog/${key}`, { replace: true });
      }
      setPost(saved);
      setBase(stored);
      setFields(next);
      persist();
      setNotice(status === "published" ? "Published." : status === "draft" ? "Draft saved." : "Updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(null);
    }
  }

  async function uploadCover(file: File) {
    const problem = imageProblem(file);
    if (problem) return setError(problem);
    setError(null);
    setCoverBusy(true);
    try {
      update({ coverImage: await withAuth(() => uploadImage(file)) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setCoverBusy(false);
    }
  }

  const published = post?.status === "published";
  const busy = saving !== null || imageBusy || coverBusy;
  const back = (
    <Link to="/admin/blog" className="text-sm text-muted no-underline hover:text-accent">
      ← All posts
    </Link>
  );

  if (loadError || !fields) {
    return (
      <div className="mx-auto max-w-[820px]">
        {back}
        <p className={`mt-4 ${loadError ? "text-[var(--pulse)]" : "text-muted"}`}>{loadError ?? "Loading…"}</p>
        {needsLogin && <LoginPanel onDone={() => finishLogin(true)} onCancel={() => finishLogin(false)} />}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[820px]">
      {back}
      <div className="mb-5 mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-medium text-ink">{post ? "Edit post" : "New post"}</h1>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${published ? "bg-[var(--pill-secondary-bg)] text-accent" : "bg-bg-raised text-muted"}`}>
          {post?.status ?? "not saved yet"}
        </span>
      </div>

      {offer ? (
        // Tanlov qilinmaguncha forma ko'rsatilmaydi: aks holda yangi yozish zaxirani bosib ketardi.
        <div role="alert" className="rounded-2xl bg-bg-raised p-4">
          <p className="font-medium text-ink">Restore unsaved copy?</p>
          <p className="mt-1 text-sm text-muted">
            This browser kept changes from {new Date(offer.savedAt).toLocaleString()} that were not saved
            {offer.title ? ` (“${offer.title}”)` : ""}.
            {post && offer.savedAt < Date.parse(post.updatedAt) ? " The server version is newer than this copy." : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className={primaryClass}
              onClick={() => {
                const { title, category, coverImage, content } = offer;
                setFields({ title, category, coverImage, content });
                setLossy(false);
                setOffer(null);
              }}
            >
              Restore
            </button>
            <button
              type="button"
              className={secondaryClass}
              onClick={() => {
                if (loadedId.current) removeDraft(loadedId.current);
                setOffer(null);
              }}
            >
              Discard copy
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <input value={fields.title} onChange={(e) => update({ title: e.target.value })} placeholder="Title" aria-label="Title" maxLength={200} className={`${fieldClass} !text-lg font-medium`} />
          {post && (
            <p className="-mt-2 break-all text-xs text-muted">
              /blog/{post.slug} — {post.publishedAt ? "fixed since first publish" : "follows the title until first publish"}
            </p>
          )}
          <label className="flex flex-col gap-1 text-xs text-muted">
            Category
            <select value={fields.category} onChange={(e) => update({ category: e.target.value })} className={fieldClass}>
              <option value="">No category</option>
              {[...new Set([...CATEGORIES, ...(base.category ? [base.category] : [])])].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-2xl bg-bg-raised p-4">
            <p className="mb-2 text-xs text-muted">Cover image (optional)</p>
            {fields.coverImage && <img src={fields.coverImage} alt="Cover preview" className="mb-3 max-h-56 w-full rounded-xl object-cover" />}
            <div className="flex flex-wrap gap-2">
              <label className={`${secondaryClass} cursor-pointer focus-within:border-accent`}>
                {coverBusy ? "Uploading…" : fields.coverImage ? "Replace cover" : "Upload cover"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  disabled={coverBusy}
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void uploadCover(file);
                  }}
                />
              </label>
              {fields.coverImage && (
                <button type="button" className={secondaryClass} onClick={() => update({ coverImage: "" })}>
                  Remove cover
                </button>
              )}
            </div>
          </div>

          {lossy && (
            <p role="alert" className="rounded-xl border border-[var(--pulse)] px-3.5 py-2.5 text-sm text-[var(--pulse)]">
              This post has formatting the editor cannot keep. It stays as it is unless you edit the text and save.
            </p>
          )}

          <Suspense fallback={<p className="text-sm text-muted">Loading editor…</p>}>
            <RichTextEditor key={session} initialContent={fields.content} onReady={handleReady} onChange={handleContent} onBusyChange={setImageBusy} withAuth={withAuth} />
          </Suspense>
          <p className="-mt-2 text-xs text-muted">The list excerpt is generated from the start of the text.</p>
        </div>
      )}

      {!offer && (
        <div className="sticky bottom-0 z-10 mt-4 rounded-t-2xl border border-line-soft bg-bg-raised p-3">
          <div className="flex flex-wrap items-center gap-2">
            {published ? (
              <button type="button" disabled={busy || !dirty} onClick={() => save()} className={primaryClass}>
                {saving ? "Updating…" : "Update"}
              </button>
            ) : (
              <>
                <button type="button" disabled={busy} onClick={() => save("published")} className={primaryClass}>
                  {saving === "published" ? "Publishing…" : "Publish"}
                </button>
                <button type="button" disabled={busy || (!!post && !dirty)} onClick={() => save("draft")} className={secondaryClass}>
                  {saving === "draft" ? "Saving…" : "Save draft"}
                </button>
              </>
            )}
            {published && post && (
              <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" className={`${secondaryClass} no-underline`}>
                View
              </a>
            )}
            <span aria-live="polite" className="text-xs text-muted">
              {notice ?? (dirty ? "Unsaved changes" : "")}
            </span>
          </div>
          {error && <p role="alert" className="mt-2 text-sm text-[var(--pulse)]">{error}</p>}
          {backupFailed && <p role="alert" className="mt-2 text-sm text-[var(--pulse)]">Browser backup is not working (storage full or blocked). Save often.</p>}
          {needsLogin && <LoginPanel onDone={() => finishLogin(true)} onCancel={() => finishLogin(false)} />}
        </div>
      )}
    </div>
  );
}
