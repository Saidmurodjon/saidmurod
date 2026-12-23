// Ommaviy sahifalarning umumiy o'rami: header, asosiy qism, footer.
import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

/**
 * `pending`: mazmun hali yuklanmoqda. Shu paytda asosiy qism butun ekranni egallaydi,
 * aks holda footer tepada ko'rinib, matn kelganda pastga sakrardi (CLS 0,34 edi).
 */
export function PageShell({ children, pending = false }: { children: ReactNode; pending?: boolean }) {
  return (
    <>
      <Header />
      <main className={pending ? "min-h-dvh" : undefined}>{children}</main>
      <Footer />
    </>
  );
}
