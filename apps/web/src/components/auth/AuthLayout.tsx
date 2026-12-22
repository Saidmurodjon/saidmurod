// Kirish va parolni tiklash sahifalarining umumiy o'rami: sayt ramkasi ichida bitta karta.
import type { ReactNode } from "react";
import { PageShell } from "../PageShell";
import "./auth.css";

/** `ready` false paytida karta joyini egallab turadi, lekin ko'rinmaydi: tugmalar keyin sakrab chiqmaydi. */
export function AuthLayout({ ready, children }: { ready: boolean; children: ReactNode }) {
  return (
    <PageShell>
      <div className="mx-auto max-w-[500px] px-4 py-5 sm:py-14">
        <section
          aria-busy={!ready}
          className="min-h-[480px] rounded-[20px] border border-line-soft bg-bg px-5 py-6 shadow-[var(--shadow)] sm:px-9 sm:py-10"
        >
          {ready && children}
        </section>
      </div>
    </PageShell>
  );
}
