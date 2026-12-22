// Ro'yxatdagi bitta yozuv kartasi (/blog va post oxiridagi "boshqa yozuvlar").
import { Link } from "react-router-dom";
import type { BlogPostSummary } from "@saidmurod/shared";
import { useLocale } from "../../i18n/LocaleContext";
import { categoryLabel, formatPostDate, hasCategory } from "./format";

// Ko'p yozuvda muqova yo'q, shuning uchun karta matn asosida qurilgan: rasm
// bo'lsa yonidan qo'shiladi, bo'lmasa bo'sh joy yoki soxta rasm qolmaydi.
export function PostCard({ post, headingLevel = 2 }: { post: BlogPostSummary; headingLevel?: 2 | 3 }) {
  const { t, locale } = useLocale();
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <Link
      to={`/blog/${post.slug}`}
      className="group flex flex-col gap-3 rounded-2xl border border-line-soft bg-bg-raised p-4 no-underline sm:p-5 transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-[var(--shadow)] sm:flex-row sm:items-center sm:gap-6"
    >
      {post.coverImage && (
        <img
          src={post.coverImage}
          alt=""
          loading="lazy"
          className="aspect-[1.9] w-full rounded-xl object-cover sm:order-last sm:aspect-[1.4] sm:w-48 sm:shrink-0"
        />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
          {hasCategory(post.category) && (
            <span className="rounded-full bg-[var(--pill-secondary-bg)] px-2.5 py-0.5 font-medium text-accent">
              {categoryLabel(post.category, t)}
            </span>
          )}
          {post.publishedAt && (
            <time dateTime={post.publishedAt} className="font-mono tabular-nums">
              {formatPostDate(post.publishedAt, locale)}
            </time>
          )}
          {post.views > 0 && <span>{t("blog.views").replace("{n}", String(post.views))}</span>}
        </div>
        <Heading className="mt-2.5 text-lg font-medium leading-snug text-ink [overflow-wrap:anywhere] sm:text-xl">{post.title}</Heading>
        <p className="mt-1.5 hyphens-auto sm:text-justify line-clamp-2 text-sm leading-relaxed text-muted [overflow-wrap:anywhere]">{post.excerpt}</p>
      </div>
    </Link>
  );
}
