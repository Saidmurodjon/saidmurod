// Bosh sahifadagi "Blogdan" va "Nashrlar" ro'yxatlari. Ikkalasi bitta bo'limda:
// kompyuterda yonma-yon, telefonda ustma-ust turadi.
import type { ReactNode } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { Publication } from "@saidmurod/shared";
import { useLocale } from "../i18n/LocaleContext";
import { useBlogPosts } from "../hooks/useBlogPosts";
import { categoryLabel, formatPostDate, hasCategory } from "./blog/format";

const ITEM_COUNT = 3;
const ROW = "flex items-center gap-3 px-4 py-3.5 sm:px-5 sm:py-4";
const ROW_LINK = `group ${ROW} no-underline transition-colors hover:bg-[var(--pill-secondary-bg)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent`;
const ROW_ICON = "h-[18px] w-[18px] shrink-0 text-muted transition-colors group-hover:text-accent";

// "Hammasi" havolasi sarlavha yonida: telefonda ro'yxat oxirigacha tushish shart emas.
function LatestColumn({ title, allLabel, allTo, loading, children }: { title: string; allLabel: string; allTo: string; loading: boolean; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-3 flex items-center justify-between gap-3 sm:mb-5">
        <h2 className="text-2xl font-medium text-ink">{title}</h2>
        <Link to={allTo} className="inline-flex min-h-11 shrink-0 items-center text-sm font-medium text-accent no-underline hover:opacity-75">
          {allLabel} →
        </Link>
      </div>
      {loading ? (
        <div aria-hidden="true" className="h-64 animate-pulse rounded-[20px] bg-bg-raised motion-reduce:animate-none" />
      ) : (
        <ul className="divide-y divide-line-soft overflow-hidden rounded-[20px] bg-bg-raised">{children}</ul>
      )}
    </div>
  );
}

function RowText({ title, meta }: { title: string; meta: string }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="line-clamp-3 text-[0.95rem] font-medium leading-snug text-ink [overflow-wrap:anywhere]">{title}</span>
      <span className="mt-1 block text-xs leading-relaxed text-muted">{meta}</span>
    </span>
  );
}

// Nashrlar tashqaridan beriladi: Hero'dagi raqam ham shu ro'yxatdan olinadi va
// bitta sahifa bir xil so'rovni ikki marta yubormasligi kerak.
// API ishlamasa yoki ro'yxat bo'sh bo'lsa ustun chizilmaydi, bo'sh sarlavha qolmaydi.
export function LatestSection({ publications }: { publications: Publication[] | null }) {
  const { t, locale } = useLocale();
  const { posts, error } = useBlogPosts(ITEM_COUNT);

  const showPosts = !error && posts?.length !== 0;
  const showPublications = publications?.length !== 0;
  if (!showPosts && !showPublications) return null;

  return (
    <section id="latest" className="py-7 sm:py-12">
      <div className={`mx-auto grid max-w-[1160px] gap-9 px-5 sm:px-8 lg:gap-8 ${showPosts && showPublications ? "lg:grid-cols-2" : ""}`}>
        {showPosts && (
          <LatestColumn title={t("research.blogLabel")} allLabel={t("research.blogAll")} allTo="/blog" loading={!posts}>
            {posts?.map((post) => (
              <li key={post.id}>
                <Link to={`/blog/${post.slug}`} className={ROW_LINK}>
                  <RowText
                    title={post.title}
                    meta={[
                      hasCategory(post.category) && categoryLabel(post.category, t),
                      post.publishedAt && formatPostDate(post.publishedAt, locale),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  />
                  <ChevronRight aria-hidden="true" className={ROW_ICON} />
                </Link>
              </li>
            ))}
          </LatestColumn>
        )}
        {showPublications && (
          <LatestColumn
            title={t("research.publicationsLabel")}
            allLabel={t("research.publicationsAll")}
            allTo={`/${locale}/research`}
            loading={!publications}
          >
            {publications?.slice(0, ITEM_COUNT).map((pub) => {
              const text = (
                <RowText
                  title={pub.title}
                  meta={[pub.venue, pub.year, pub.citationCount ? t("research.citations").replace("{n}", String(pub.citationCount)) : ""]
                    .filter(Boolean)
                    .join(" · ")}
                />
              );
              // Havolasi yo'q nashr bosiladigandek ko'rinmasligi uchun oddiy qator bo'lib qoladi.
              return (
                <li key={pub.id}>
                  {pub.url ? (
                    <a href={pub.url} target="_blank" rel="noreferrer" className={ROW_LINK}>
                      {text}
                      <ArrowUpRight aria-hidden="true" className={ROW_ICON} />
                    </a>
                  ) : (
                    <div className={ROW}>{text}</div>
                  )}
                </li>
              );
            })}
          </LatestColumn>
        )}
      </div>
    </section>
  );
}
