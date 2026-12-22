// /blog — yozuvlar ro'yxati. Filtr, qidiruv, saralash va ochilgan sahifalar
// soni URL'da turadi: havolani ulashgan odam ham aynan shu ko'rinishni ko'radi.
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { PostCard } from "../components/blog/PostCard";
import { LoadError } from "../components/blog/LoadError";
import { categoryLabel, hasCategory } from "../components/blog/format";
import { useBlogPosts } from "../hooks/useBlogPosts";
import { useLocale } from "../i18n/LocaleContext";

const PAGE_SIZE = 9;
// API'ning yuqori chegarasi; bo'lim tugmalarini hosil qilish uchun hammasi olinadi.
const MAX_LIMIT = 500;
const CATEGORY_ORDER = ["energy", "technology", "personal"];

const pillClass = (active: boolean) =>
  `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
    active ? "bg-accent text-[var(--pill-primary-ink)]" : "bg-bg-raised text-muted hover:text-ink"
  }`;

// Bo'lim tugmalari faqat yozuvi bor bo'limlardan yig'iladi — bosilganda bo'sh
// sahifa chiqadigan tugma ko'rsatilmaydi.
export function BlogPage() {
  const { t } = useLocale();
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const q = (params.get("q") ?? "").trim().slice(0, 100);
  const sort = params.get("sort") === "popular" ? "popular" : "newest";
  const page = Math.min(Math.max(1, Math.floor(Number(params.get("page"))) || 1), Math.ceil(MAX_LIMIT / PAGE_SIZE));

  const { posts, total, loading, error, retry } = useBlogPosts(Math.min(page * PAGE_SIZE, MAX_LIMIT), {
    category,
    q,
    sort,
  });
  const { posts: allPosts } = useBlogPosts(MAX_LIMIT);

  const present = [...new Set((allPosts ?? []).map((p) => p.category).filter(hasCategory))];
  if (category && !present.includes(category)) present.push(category);
  const rank = (c: string) => (CATEGORY_ORDER.indexOf(c) + 1 || CATEGORY_ORDER.length + 1);
  const categories = present.sort((a, b) => rank(a) - rank(b));

  // Har qanday filtr o'zgarsa sahifalash boshidan boshlanadi. `replace` —
  // qidiruv harflari brauzer tarixini to'ldirib yubormasin.
  const update = (name: string, value: string) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(name, value);
        else next.delete(name);
        if (name !== "page") next.delete("page");
        return next;
      },
      { replace: true },
    );
  };

  const [input, setInput] = useState(q);
  const [seenQ, setSeenQ] = useState(q);
  // URL tashqaridan o'zgarsa (orqaga, "Blog" havolasi) maydon unga moslashadi.
  if (q !== seenQ) {
    setSeenQ(q);
    if (input.trim() !== q) setInput(q);
  }

  useEffect(() => {
    if (input.trim() === q) return;
    const timer = window.setTimeout(() => update("q", input.trim()), 300);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, q]);

  const filtered = Boolean(category || q);

  return (
    <PageShell>
      <Seo title={t("seo.blog.title")} description={t("seo.blog.description")} path="/blog" localized={false} />
      <div className="mx-auto max-w-[860px] px-5 py-9 sm:px-8 sm:py-20">
        <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">{t("blog.title")}</h1>
        <p className="mt-4 prose-justify max-w-2xl text-base sm:mt-5 sm:text-lg leading-relaxed text-muted">{t("blog.lede")}</p>

        <label className="relative mt-6 block sm:mt-8">
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={input}
            maxLength={100}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("blog.search")}
            aria-label={t("blog.search")}
            className="w-full rounded-full border border-line-soft bg-bg-raised py-3 pl-11 pr-4 text-base text-ink placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </label>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label={t("blog.category")} className="flex flex-wrap gap-2">
            {categories.length > 0 &&
              ["", ...categories].map((c) => (
                <button
                  key={c || "all"}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => update("category", c)}
                  className={pillClass(category === c)}
                >
                  {c ? categoryLabel(c, t) : t("blog.all")}
                </button>
              ))}
          </div>
          <div role="group" aria-label={t("blog.sort")} className="flex gap-1 rounded-full border border-line-soft p-1">
            {(["newest", "popular"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={sort === value}
                onClick={() => update("sort", value === "newest" ? "" : value)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  sort === value ? "bg-[var(--pill-secondary-bg)] text-accent" : "text-muted hover:text-ink"
                }`}
              >
                {t(`blog.${value}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 sm:mt-8" aria-busy={loading}>
          {error ? (
            <LoadError onRetry={retry} />
          ) : !posts ? (
            <div role="status" aria-label={t("blog.loading")} className="flex flex-col gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-36 animate-pulse rounded-2xl bg-bg-raised motion-reduce:animate-none" />
              ))}
            </div>
          ) : posts.length === 0 && !loading ? (
            <div className="py-12 text-center">
              <p className="text-muted">{t(filtered ? "blog.empty" : "blog.emptyAll")}</p>
              {filtered && (
                <button
                  type="button"
                  onClick={() => {
                    setInput("");
                    setParams({}, { replace: true });
                  }}
                  className="mt-4 text-sm font-medium text-accent hover:opacity-75"
                >
                  {t("blog.reset")}
                </button>
              )}
            </div>
          ) : (
            <>
              <ul className={`flex flex-col gap-3 transition-opacity ${loading ? "opacity-60" : ""}`}>
                {posts.map((post) => (
                  <li key={post.id} className="animate-fade-up">
                    <PostCard post={post} />
                  </li>
                ))}
              </ul>
              {total > posts.length && page * PAGE_SIZE < MAX_LIMIT && (
                <div className="mt-8 text-center">
                  <button type="button" disabled={loading} onClick={() => update("page", String(page + 1))} className={pillClass(false)}>
                    {t(loading ? "blog.loading" : "blog.loadMore")}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}
