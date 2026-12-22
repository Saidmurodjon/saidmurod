// Sahifa o'z tugmalarini yuqori panelga shu orqali chiqaradi: panel qobiqda, holat esa sahifada.
import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";

export const TopActionsSlot = createContext<HTMLElement | null>(null);

export function AdminTopActions({ children }: { children: ReactNode }) {
  const slot = useContext(TopActionsSlot);
  return slot && createPortal(children, slot);
}
