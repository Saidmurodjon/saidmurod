// Kirish va parolni tiklash sahifalarining umumiy o'rami: sayt ramkasi ichida
// ikki panelli karta (861px dan tor ekranda ustma-ust).
import type { ReactNode } from "react";
import { PageShell } from "../PageShell";
import { AuthPanel } from "./AuthPanel";
import "./auth.css";

/** `ready` false paytida karta joyini egallab turadi, lekin ko'rinmaydi: tugmalar keyin sakrab chiqmaydi. */
export function AuthLayout({ ready, children }: { ready: boolean; children: ReactNode }) {
  return (
    <PageShell>
      <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-8 sm:py-10">
        <div className="grid overflow-hidden rounded-[20px] border border-line-soft bg-bg shadow-[var(--shadow)] min-[861px]:min-h-[660px] min-[861px]:grid-cols-2">
          <AuthPanel />
          <section
            aria-busy={!ready}
            className="flex min-h-[560px] min-w-0 flex-col justify-start px-5 pb-8 pt-7 min-[861px]:justify-center min-[861px]:px-9 min-[861px]:py-10"
          >
            {ready && children}
          </section>
        </div>
      </div>
    </PageShell>
  );
}
