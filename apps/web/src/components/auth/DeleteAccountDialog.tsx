// Hisobni o'chirishni tasdiqlash oynasi. Native <dialog>: fokusni ushlab turish,
// Esc va orqa fonni to'sish brauzerning o'zida. Fokus avval "Bekor qilish"da,
// tasodifiy Enter hisobni o'chirib yubormasin.
import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useLocale } from "../../i18n/LocaleContext";
import { toAuthErrorCode, type AuthErrorCode } from "./authApi";
import { Notice } from "./Notice";
import { dangerButton, outlineButton } from "./styles";

export function DeleteAccountDialog({ onConfirm, onClose }: { onConfirm: () => Promise<void>; onClose: () => void }) {
  const { t } = useLocale();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<AuthErrorCode | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    // Yopilmasdan olib tashlansa brauzer fokusni ochgan tugmaga qaytarmaydi.
    return () => dialog?.close();
  }, []);

  async function handleConfirm() {
    setFailure(null);
    setBusy(true);
    try {
      await onConfirm();
    } catch (error) {
      setFailure(toAuthErrorCode(error));
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-title"
      aria-describedby="delete-text"
      // So'rov ketayotganda Esc oynani yopmasin: natija ko'rinmay qolardi.
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-[20px] border border-line-soft bg-bg p-6 text-ink shadow-[var(--shadow)] backdrop:bg-black/50"
    >
      <h2 id="delete-title" className="text-xl font-semibold tracking-tight">
        {t("account.deleteDialog.title")}
      </h2>
      <p id="delete-text" className="prose-justify mt-2 leading-relaxed text-muted">
        {t("account.deleteDialog.text")}
      </p>
      {failure && (
        <div className="mt-4">
          <Notice tone="error">{t(`auth.errors.${failure}`)}</Notice>
        </div>
      )}
      <div className="mt-5 flex flex-col-reverse gap-2.5 min-[400px]:flex-row min-[400px]:justify-end">
        <button type="button" autoFocus disabled={busy} onClick={onClose} className={outlineButton}>
          {t("account.deleteDialog.cancel")}
        </button>
        <button type="button" disabled={busy} aria-busy={busy} onClick={() => void handleConfirm()} className={dangerButton}>
          {busy && <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />}
          {t("account.deleteDialog.confirm")}
        </button>
      </div>
    </dialog>
  );
}
