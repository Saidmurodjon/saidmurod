// Yuborish tugmasi: kutish paytida bloklanadi va aylanuvchi belgi chiqadi,
// so'rov ikki marta ketmasin.
import type { ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { primaryButton } from "./styles";

export function SubmitButton({ busy, disabled = false, children }: { busy: boolean; disabled?: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={busy || disabled} aria-busy={busy} className={`${primaryButton} mt-4 w-full sm:mt-5`}>
      {busy && <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />}
      {children}
    </button>
  );
}
