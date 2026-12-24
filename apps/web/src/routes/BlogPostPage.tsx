// /blog/:slug — bitta yozuvni o'qish sahifasi.
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Share2 } from "lucide-react";
import type { BlogPost } from "@saidmurod/shared";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { PostCard } from "../components/blog/PostCard";
import { LoadError } from "../components/blog/LoadError";
import { categoryLabel, formatPostDate, hasCategory, readingMinutes } from "../components/blog/format";
import { useBlogPost } from "../hooks/useBlogPost";
import { useBlogPosts } from "../hooks/useBlogPosts";
import { useLocale } from "../i18n/LocaleContext";
import { sanitizeContent } from "../lib/sanitize";
import { NotFound } from "./NotFound";
import "../styles/reader.css";

const RELATED_COUNT = 3;
// Bir mavzudagilar ro'yxat pastida ham bo'lishi mumkin, shuning uchun ko'proq olinadi.
const RELATED_POOL = 50;

// Telefonda tizimning ulashish oynasi, u yo'q joyda havolani nusxalash.
function ShareButton({ title }: { title: string }) {
  const { t } = useLocale();
  const [notice, setNotice] = useState("");

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNotice(t("blog.copied"));
    } catch (error) {
      // Foydalanuvchi oynani yopgani xato emas.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setNotice(t("blog.copyFailed"));
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex items-center gap-2 rounded-full border border-line-soft bg-bg-raised px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-accent"
    >
      <Share2 aria-hidden="true" className="h-4 w-4 text-accent" />
      <span aria-live="polite">{notice || t("blog.share")}</span>
    </button>
  );
}

// Matn tozalash har renderda qayta ishlamasligi uchun alohida komponent va memo.
function Article({ post }: { post: BlogPost }) {
  const { t, locale } = useLocale();
  const html = useMemo(() => sanitizeContent(post.content), [post.content]);
  const { posts } = useBlogPosts(RELATED_POOL);
  const others = (posts ?? []).filter((p) => p.slug !== post.slug);
  const sameTopic = hasCategory(post.category) ? others.filter((p) => p.category === post.category) : [];
  // Mavzuda bittagina yozuv bo'lsa bo'lim bo'm-bo'sh ko'rinadi, unda boshqalari bilan to'ldiriladi.
  const isTopical = sameTopic.length >= 2;
  const related = (isTopical ? sameTopic : [...new Set([...sameTopic, ...others])]).slice(0, RELATED_COUNT);

  return (
    <>
      <Seo
        title={post.title}
        description={post.excerpt}
        path={`/blog/${post.slug}`}
        localized={false}
        type="article"
        image={post.coverImage ?? undefined}
      />
      <article className="animate-fade-up">
        {/* Muqova sarlavha yonida: matn birinchi ekrandayoq boshlanadi. Telefonda ustma-ust. */}
        <header className={post.coverImage ? "grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_320px] sm:gap-7" : undefined}>
          <div className="min-w-0">
            <h1 className="text-[1.6rem] font-medium leading-tight tracking-tight text-ink [overflow-wrap:anywhere] [text-wrap:balance] sm:text-[2rem]">
              {post.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted">
              {hasCategory(post.category) && (
                <Link
                  to={`/blog?category=${encodeURIComponent(post.category)}`}
                  className="rounded-full bg-[var(--pill-secondary-bg)] px-2.5 py-0.5 text-xs font-medium text-accent no-underline"
                >
                  {categoryLabel(post.category, t)}
                </Link>
              )}
              {post.publishedAt && <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt, locale)}</time>}
              <span>{t("blog.minutes").replace("{n}", String(readingMinutes(post.content)))}</span>
              <span>{t("blog.views").replace("{n}", String(post.views))}</span>
            </div>
          </div>
          {post.coverImage && (
            <img src={post.coverImage} alt="" className="aspect-[1.9] w-full rounded-xl bg-bg-raised object-cover" />
          )}
        </header>
        <div className="reader mt-6" dangerouslySetInnerHTML={{ __html: html }} />
        <div className="mt-7">
          <ShareButton title={post.title} />
        </div>
      </article>
      {related.length > 0 && (
        <section className="mt-8 border-t border-line-soft pt-6">
          <h2 className="mb-4 text-lg font-medium text-ink">{t(isTopical ? "blog.sameTopic" : "blog.more")}</h2>
          <ul className="flex flex-col gap-3">
            {related.map((p) => (
              <li key={p.id}>
                <PostCard post={p} headingLevel={3} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

// Uch holat ajratilgan: yo'q yozuv — saytning 404'i, tarmoq xatosi — qayta urinish.
export function BlogPostPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { t } = useLocale();
  const { state, retry } = useBlogPost(slug);

  if (state.status === "notFound") return <NotFound />;

  return (
    <PageShell pending={state.status === "loading"}>
      {/* Matn 760px: justify'da so'z orasi ochilmasligi uchun qator yetarlicha uzun, o'qishga esa hali qulay. */}
      <div className="mx-auto max-w-[824px] px-5 py-6 sm:px-8 sm:py-8">
        <Link to="/blog" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent no-underline hover:opacity-75">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {t("blog.back")}
        </Link>
        {state.status === "error" && <LoadError onRetry={retry} />}
        {state.status === "loading" && (
          <div role="status" aria-label={t("blog.loading")} className="flex animate-pulse flex-col gap-4 motion-reduce:animate-none">
            <div className="h-10 w-4/5 rounded-lg bg-bg-raised" />
            <div className="h-4 w-1/3 rounded bg-bg-raised" />
            <div className="mt-4 h-64 rounded-2xl bg-bg-raised" />
          </div>
        )}
        {/* key: boshqa yozuvga o'tganda "nusxalandi" kabi holatlar qolib ketmasin. */}
        {state.status === "ready" && <Article key={state.post.slug} post={state.post} />}
      </div>
    </PageShell>
  );
}
