// Xato haqida xabar oynasi. DeleteAccountDialog kabi native <dialog>: fokus, Esc va
// orqa fonni to'sish brauzerning o'zida.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { MISTAKE_LIMITS } from "@saidmurod/shared";
import { useMistakeReport } from "../hooks/useMistakeReport";
import { useLocale } from "../i18n/LocaleContext";
import type { SelectedText } from "../lib/selection";
import { Notice } from "./auth/Notice";
import { outlineButton, primaryButton } from "./auth/styles";

/** `selected` bo'lsa izoh ixtiyoriy, bo'lmasa xato qayerdaligini faqat izohdan bilamiz. */
export function ReportMistakeDialog({ selected, onClose }: { selected: SelectedText | null; onClose: () => void }) {
  const { t } = useLocale();
  const { status, send } = useMistakeReport();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [comment, setComment] = useState("");
  const busy = status === "sending";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    // Yopilmasdan olib tashlansa brauzer fokusni ochgan tugmaga qaytarmaydi.
    return () => dialog?.close();
  }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    // Faqat yo'l: manzilning ?access= qismida CV kaliti bo'lishi mumkin.
    const pagePath = window.location.pathname.slice(0, MISTAKE_LIMITS.pagePath);
    void send({ pagePath, ...selected, comment: comment.trim() || undefined });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="mistake-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-[20px] border border-line-soft bg-bg p-6 text-base text-ink shadow-[var(--shadow)] backdrop:bg-black/50"
    >
      <h2 id="mistake-title" className="text-xl font-semibold tracking-tight">
        {t("mistake.title")}
      </h2>
      {status === "success" ? (
        <>
          <div className="mt-4">
            <Notice tone="success">{t("mistake.success")}</Notice>
          </div>
          <div className="mt-5 flex justify-end">
            <button type="button" autoFocus onClick={onClose} className={outlineButton}>
              {t("mistake.close")}
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={submit}>
          {selected && (
            <blockquote className="mt-4 max-h-32 overflow-y-auto rounded-r-xl border-l-2 border-accent bg-bg-raised px-4 py-3 text-sm leading-relaxed break-words">
              {selected.quote}
            </blockquote>
          )}
          <label htmlFor="mistake-comment" className="mb-1.5 mt-4 block text-sm font-semibold">
            {t(selected ? "mistake.commentOptional" : "mistake.comment")}
          </label>
          <textarea
            id="mistake-comment"
            autoFocus
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required={!selected}
            maxLength={MISTAKE_LIMITS.comment}
            rows={3}
            className="w-full rounded-2xl border border-[var(--pill-secondary-border)] bg-bg-raised px-4 py-3 text-base text-ink outline-none transition-[border-color,box-shadow] focus:border-accent focus:ring-4 focus:ring-accent/20"
          />
          {(status === "error" || status === "limited") && (
            <div className="mt-3">
              <Notice tone="error">{t(`mistake.${status}`)}</Notice>
            </div>
          )}
          <div className="mt-5 flex flex-col-reverse gap-2.5 min-[400px]:flex-row min-[400px]:justify-end">
            <button type="button" disabled={busy} onClick={onClose} className={outlineButton}>
              {t("mistake.cancel")}
            </button>
            <button type="submit" disabled={busy || (!selected && !comment.trim())} aria-busy={busy} className={primaryButton}>
              {busy && <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />}
              {t("mistake.submit")}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
