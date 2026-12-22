// Saqlanmagan maqolani o'quvchi ko'radigan ko'rinishda ochadi.
import { useEffect, useMemo, useRef } from "react";
import { X } from "lucide-react";
import { sanitizeContent } from "../../lib/sanitize";
import { adminCategoryLabel } from "../ui/format";
import type { PostFields } from "./draft";
import "../../styles/reader.css";

// Alohida oyna, muharrir o'rniga emas: Tiptap yopilsa, "bekor qilish" tarixi yo'qolardi.
export function PostPreview({ fields, onClose }: { fields: PostFields; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const html = useMemo(() => sanitizeContent(fields.content), [fields.content]);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={ref} className="adm-dialog ped-preview" aria-label="Ko'rib chiqish" onCancel={onClose}>
      <button type="button" className="adm-btn icon ped-preview-close" onClick={onClose} aria-label="Yopish" title="Yopish">
        <X aria-hidden="true" />
      </button>
      <p className="adm-help">{adminCategoryLabel(fields.category || null)}</p>
      <h1 className="mt-1 text-3xl font-medium leading-tight">{fields.title || "Sarlavhasiz"}</h1>
      {fields.coverImage && <img src={fields.coverImage} alt="" className="mt-6 aspect-[1.9] w-full rounded-2xl object-cover" />}
      <div className="reader mt-6" dangerouslySetInnerHTML={{ __html: html }} />
    </dialog>
  );
}
