// Jadval qatoridagi "yana" menyusi.
import { useId, useRef, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";

// Popover sahifa ustida ochiladi, shuning uchun joyi tugmaga qarab qo'lda qo'yiladi;
// pastda joy qolmasa, tepaga ochiladi.
export function RowMenu({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  function place() {
    if (!button.current || !menu.current) return;
    const at = button.current.getBoundingClientRect();
    const height = menu.current.offsetHeight;
    const below = at.bottom + 4 + height < window.innerHeight;
    menu.current.style.top = `${below ? at.bottom + 4 : at.top - 4 - height}px`;
    menu.current.style.right = `${document.documentElement.clientWidth - at.right}px`;
  }

  return (
    <>
      <button ref={button} type="button" className="adm-btn icon ghost" aria-label={label} title={label} popoverTarget={id}>
        <MoreHorizontal aria-hidden="true" />
      </button>
      <div ref={menu} id={id} popover="auto" className="adm-menu" onToggle={place} onClick={() => menu.current?.hidePopover()}>
        {children}
      </div>
    </>
  );
}
