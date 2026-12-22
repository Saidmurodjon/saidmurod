// Tarmoq/server xatosi holati: 404'dan farqli, qayta urinish mumkin.
import { useLocale } from "../../i18n/LocaleContext";

// Ro'yxat va post sahifasida bir xil ko'rinishi uchun alohida.
export function LoadError({ onRetry }: { onRetry: () => void }) {
  const { t } = useLocale();

  return (
    <div role="alert" className="rounded-2xl border border-line-soft bg-bg-raised p-8 text-center">
      <p className="text-muted">{t("blog.error")}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90"
      >
        {t("blog.retry")}
      </button>
    </div>
  );
}
