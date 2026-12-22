// Qaytarib bo'lmaydigan yoki saytga chiqadigan amaldan oldingi tasdiq oynasi.
import { useEffect, useRef } from "react";

// Brauzerning <dialog>i: fokusni ichida ushlaydi va Esc'da yopiladi.
export function ConfirmDialog({
  title,
  text,
  action,
  danger = false,
  busy = false,
  onConfirm,
  onClose,
}: {
  title: string;
  text: string;
  action: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="adm-dialog"
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <h2 id="confirm-title">{title}</h2>
      <p>{text}</p>
      <div className="adm-dialog-actions">
        <button type="button" className="adm-btn" disabled={busy} autoFocus onClick={onClose}>
          Bekor qilish
        </button>
        <button type="button" className={`adm-btn ${danger ? "danger" : "primary"}`} disabled={busy} onClick={onConfirm}>
          {busy ? "Bajarilmoqda…" : action}
        </button>
      </div>
    </dialog>
  );
}
