// Blog yozuvini yaratish va tahrirlash (/admin/blog/:id, "new" = yangi).
// Asosiy qoida: yozilgan matn yo'qolmasligi kerak - brauzerda zaxira, 401'da joyida login.
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Eye, ImagePlus, Save, Send } from "lucide-react";
import { CATEGORIES, imageProblem, request, uploadImage, ApiError, type Post, type PostStatus } from "./blog/api";
import { readDraft, removeDraft, writeDraft, type PostFields, type StoredDraft } from "./blog/draft";
import { LoginPanel } from "./blog/LoginPanel";
import { PostPreview } from "./blog/PostPreview";
import { AdminTopActions } from "./ui/AdminTopActions";
import { ConfirmDialog } from "./ui/ConfirmDialog";
import { adminCategoryLabel, formatDayTime } from "./ui/format";

const RichTextEditor = lazy(() => import("./blog/RichTextEditor"));

const EMPTY: PostFields = { title: "", excerpt: "", category: "", coverImage: "", content: "<p></p>" };
const AUTOSAVE_MS = 600;

const toFields = (post: Post): PostFields => ({
  title: post.title,
  excerpt: post.excerpt,
  category: post.category ?? "",
  coverImage: post.coverImage ?? "",
  content: post.content,
});

const isSame = (a: PostFields, b: PostFields) =>
  a.title === b.title && a.excerpt === b.excerpt && a.category === b.category && a.coverImage === b.coverImage && a.content === b.content;

// Faqat o'zgargan maydonlar yuboriladi: sarlavha tahriri eski matnni qayta formatlab yubormasin.
function changedFields(fields: PostFields, base: PostFields) {
  return {
    ...(fields.title !== base.title ? { title: fields.title.trim() } : {}),
    ...(fields.excerpt !== base.excerpt ? { excerpt: fields.excerpt.trim() } : {}),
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

// Tasdiq oynasidan oldin ham, saqlashda ham bir xil tekshiriladi. Qoralama matnsiz saqlanaveradi.
function missing(fields: PostFields, forPublic: boolean) {
  if (!fields.title.trim()) return "Avval sarlavha yozing.";
  const hasText = /<(img|hr)\b/.test(fields.content) || fields.content.replace(/<[^>]*>/g, "").trim() !== "";
  return forPublic && !hasText ? "Chop etishdan oldin matn yozing." : null;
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
  const [confirming, setConfirming] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [dragging, setDragging] = useState(false);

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
          reject = () => fail(new Error("Kirilmadi, shuning uchun hech narsa yuborilmadi. Matningiz joyida."));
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
    // Tavsif maydoni chiqishidan oldingi zaxirada excerpt yo'q.
    const draft = stored && { ...stored, excerpt: stored.excerpt ?? server.excerpt, content: stored.content || server.content };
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
      .catch((err: unknown) => !cancelled && setLoadError(err instanceof Error ? err.message : "Maqolani yuklab bo'lmadi"));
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
    setError(null);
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
    const problem = missing(sent, status === "published" || post?.status === "published");
    if (problem) return setError(problem);

    setSaving(status ?? "update");
    try {
      const saved = await withAuth(() =>
        post
          ? request<Post>(`/api/admin/blog/${post.id}`, "PATCH", { ...changedFields(sent, base), ...(status ? { status } : {}) })
          : request<Post>("/api/admin/blog", "POST", {
              title: sent.title.trim(),
              content: sent.content,
              excerpt: sent.excerpt.trim(),
              category: sent.category || null,
              coverImage: sent.coverImage || null,
              status: status ?? "draft",
            }),
      );
      const key = String(saved.id);
      // So'rov ketayotganda yozishda davom etilgan bo'lsa, o'sha o'zgarishlar "saqlanmagan" bo'lib qoladi.
      const now = latest.current.fields ?? sent;
      // Tavsif bo'sh yoki avtomatik bo'lsa, uni server matndan oladi: forma ham o'shani ko'rsatsin.
      const stored: PostFields = { ...sent, title: saved.title, excerpt: saved.excerpt };
      const next = isSame(now, sent) ? stored : { ...now, excerpt: now.excerpt === sent.excerpt ? saved.excerpt : now.excerpt };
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
      setNotice(status === "published" ? "Chop etildi." : status === "draft" ? "Qoralama saqlandi." : "Yangilandi.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Saqlab bo'lmadi");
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
      setError(err instanceof Error ? err.message : "Rasm yuklanmadi");
    } finally {
      setCoverBusy(false);
    }
  }

  const published = post?.status === "published";
  const busy = saving !== null || imageBusy || coverBusy;

  if (loadError || !fields) {
    return (
      <>
        <p className={loadError ? "adm-notice danger" : "adm-help"}>{loadError ?? "Yuklanmoqda…"}</p>
        {needsLogin && <LoginPanel onDone={() => finishLogin(true)} onCancel={() => finishLogin(false)} />}
      </>
    );
  }

  // Tanlov qilinmaguncha forma ko'rsatilmaydi: aks holda yangi yozish zaxirani bosib ketardi.
  if (offer) {
    return (
      <div role="alert" className="adm-card mx-auto max-w-[560px] p-5">
        <h2 className="font-medium">Saqlanmagan nusxa bor. Tiklaymizmi?</h2>
        <p className="mt-1 text-[13px] text-muted">
          Bu brauzerda {formatDayTime(offer.savedAt)} dagi o'zgarishlar qolgan{offer.title ? ` («${offer.title}»)` : ""}.
          {post && offer.savedAt < Date.parse(post.updatedAt) ? " Serverdagi maqola bu nusxadan yangiroq." : ""}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="adm-btn primary"
            onClick={() => {
              const { title, excerpt, category, coverImage, content } = offer;
              setFields({ title, excerpt, category, coverImage, content });
              setLossy(false);
              setOffer(null);
            }}
          >
            Tiklash
          </button>
          <button
            type="button"
            className="adm-btn"
            onClick={() => {
              if (loadedId.current) removeDraft(loadedId.current);
              setOffer(null);
            }}
          >
            Nusxani o'chirish
          </button>
        </div>
      </div>
    );
  }

  function askPublish() {
    const problem = fields && missing(fields, true);
    setError(problem);
    if (!problem) setConfirming(true);
  }

  return (
    <>
      <AdminTopActions>
        <button type="button" className="adm-btn ghost" onClick={() => setPreviewing(true)} aria-label="Ko'rib chiqish" title="Ko'rib chiqish">
          <Eye aria-hidden="true" /> <span className="hide-sm">Ko'rib chiqish</span>
        </button>
        {published ? (
          <button type="button" className="adm-btn primary" disabled={busy || !dirty} onClick={() => save()}>
            <Save aria-hidden="true" /> {saving ? "Saqlanmoqda…" : "Yangilash"}
          </button>
        ) : (
          <>
            <button type="button" className="adm-btn" disabled={busy || (!!post && !dirty)} onClick={() => save("draft")} aria-label="Qoralamani saqlash" title="Qoralamani saqlash">
              <Save aria-hidden="true" /> <span className="hide-sm">{saving === "draft" ? "Saqlanmoqda…" : "Qoralamani saqlash"}</span>
            </button>
            <button type="button" className="adm-btn primary" disabled={busy} onClick={askPublish}>
              <Send aria-hidden="true" /> Chop etish
            </button>
          </>
        )}
      </AdminTopActions>

      {(error || backupFailed || needsLogin) && (
        <div className="ped-alerts">
          {error && (
            <p role="alert" className="adm-notice danger">
              <span>{error}</span>
            </p>
          )}
          {backupFailed && (
            <p role="alert" className="adm-notice warn">
              <span>Brauzer zaxira nusxani saqlay olmayapti (joy to'lgan yoki yopiq). Tez-tez saqlab turing.</span>
            </p>
          )}
          {needsLogin && <LoginPanel onDone={() => finishLogin(true)} onCancel={() => finishLogin(false)} />}
        </div>
      )}

      <div className="ped">
        <div className="ped-main">
          {lossy && (
            <p role="alert" className="adm-notice warn">
              <span>Bu maqolada muharrir saqlay olmaydigan bezak bor. Matnni o'zgartirib saqlamasangiz, u o'z holicha qoladi.</span>
            </p>
          )}
          <div className="adm-card ped-paper">
            <textarea
              className="ped-title"
              rows={2}
              value={fields.title}
              onChange={(e) => update({ title: e.target.value.replace(/\n/g, " ") })}
              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
              placeholder="Sarlavha"
              aria-label="Sarlavha"
              maxLength={200}
            />
            <Suspense fallback={<p className="adm-help">Muharrir yuklanmoqda…</p>}>
              <RichTextEditor key={session} initialContent={fields.content} onReady={handleReady} onChange={handleContent} onBusyChange={setImageBusy} withAuth={withAuth} />
            </Suspense>
          </div>
        </div>

        <aside className="ped-side" aria-label="Maqola sozlamalari">
          <section className="adm-card flex flex-col gap-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className={`adm-badge ${published ? "ok" : "warn"}`}>{published ? "Chop etilgan" : post ? "Qoralama" : "Hali saqlanmagan"}</span>
              {published && (
                <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" className="adm-help underline">
                  Saytda ko'rish
                </a>
              )}
            </div>
            <p className="adm-help" aria-live="polite">
              {notice ?? (dirty ? "Saqlanmagan o'zgarishlar bor" : post ? `Oxirgi saqlash: ${formatDayTime(post.updatedAt)}` : "Yozganlaringiz brauzerda ham saqlanib turadi.")}
            </p>
          </section>

          <section className="adm-card flex flex-col gap-3 p-4">
            <label className="adm-field">
              Bo'lim
              <select className="adm-input" value={fields.category} onChange={(e) => update({ category: e.target.value })}>
                <option value="">Tanlanmagan</option>
                {[...new Set([...CATEGORIES, ...(base.category ? [base.category] : [])])].map((c) => (
                  <option key={c} value={c}>
                    {adminCategoryLabel(c)}
                  </option>
                ))}
              </select>
            </label>
            <label className="adm-field">
              Tavsif
              <textarea
                className="adm-input ped-excerpt"
                rows={4}
                maxLength={160}
                value={fields.excerpt}
                onChange={(e) => update({ excerpt: e.target.value.replace(/\n/g, " ") })}
              />
              <span className="adm-help font-normal">Google natijasida va havola ulashilganda chiqadi: {fields.excerpt.length}/160. Bo'sh qoldirilsa, matn boshidan olinadi.</span>
            </label>
            {post && (
              <div className="adm-field">
                Havola
                <p className="adm-help break-all font-normal">
                  /blog/{post.slug}
                  <br />
                  {post.publishedAt ? "Chop etilgani uchun o'zgarmaydi." : "Chop etilguncha sarlavhaga qarab o'zgaradi."}
                </p>
              </div>
            )}
          </section>

          <section className="adm-card flex flex-col gap-3 p-4">
            <p className="text-[13px] font-medium">Muqova rasmi</p>
            {fields.coverImage && <img src={fields.coverImage} alt="Muqova" className="aspect-[1.9] w-full rounded-xl object-cover" />}
            <label
              className={`ped-drop ${dragging ? "over" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const file = e.dataTransfer.files[0];
                if (file && !coverBusy) void uploadCover(file);
              }}
            >
              <ImagePlus aria-hidden="true" />
              {coverBusy ? "Yuklanmoqda…" : fields.coverImage ? "Almashtirish" : "Rasm tanlang yoki shu yerga tashlang"}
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
              <button type="button" className="adm-btn" onClick={() => update({ coverImage: "" })}>
                Muqovani olib tashlash
              </button>
            )}
          </section>
        </aside>
      </div>

      {confirming && (
        <ConfirmDialog
          title="Maqolani chop etasizmi?"
          text={`«${fields.title}» saytda hamma uchun ochiladi. Havolasi shundan keyin o'zgarmaydi.`}
          action="Ha, chop etish"
          onConfirm={() => {
            setConfirming(false);
            void save("published");
          }}
          onClose={() => setConfirming(false)}
        />
      )}
      {previewing && <PostPreview fields={fields} onClose={() => setPreviewing(false)} />}
    </>
  );
}
