// Forma ustidagi/ostidagi xabar. Xato "alert" sifatida darhol o'qiladi,
// muvaffaqiyat "status" sifatida navbat bilan (ekran o'qigichni bo'lmaydi).
import type { ReactNode } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";

export function Notice({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  const isError = tone === "error";
  const Icon = isError ? CircleAlert : CircleCheck;
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm leading-relaxed text-ink ${
        isError ? "border-pulse/50 bg-pulse/10" : "border-accent/40 bg-accent/10"
      }`}
    >
      <Icon aria-hidden="true" className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${isError ? "text-pulse" : "text-accent"}`} />
      <span className="min-w-0">{children}</span>
    </div>
  );
}
