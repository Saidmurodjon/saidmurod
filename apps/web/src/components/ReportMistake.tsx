// Footer'dagi "Xato topdingizmi?" qatori va Ctrl+Enter. Ikkalasi bitta oynani ochadi:
// telefonda klaviatura yo'q, shuning uchun yozuvning o'zi ham bosiladi.
import { useEffect, useRef, useState } from "react";
import { useLocale } from "../i18n/LocaleContext";
import { readSelection, type SelectedText } from "../lib/selection";
import { ReportMistakeDialog } from "./ReportMistakeDialog";

const KEYS = /Mac/.test(navigator.platform) ? "⌘ + Enter" : "Ctrl + Enter";

export function ReportMistake() {
  const { t } = useLocale();
  const [report, setReport] = useState<{ selected: SelectedText | null } | null>(null);
  // Tugma bosilganda brauzer belgilangan matnni bekor qilishi mumkin, shuning uchun u oldinroq o'qiladi.
  const beforePress = useRef<SelectedText | null>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey) || e.repeat) return;
      // Maydon ichida Ctrl+Enter boshqa ma'noda bosiladi, ochiq oyna ustiga ikkinchisi chiqmasin.
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable='true']")) return;
      if (document.querySelector("dialog[open]")) return;
      const selected = readSelection();
      if (!selected) return;
      // Fokusdagi havola yoki tugma ham shu Enter bilan bosilib ketmasin.
      e.preventDefault();
      setReport({ selected });
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-x-1.5">
      <span>{t("mistake.question")}</span>
      <button
        type="button"
        onPointerDown={() => {
          beforePress.current = readSelection();
        }}
        onClick={() => {
          setReport({ selected: beforePress.current ?? readSelection() });
          beforePress.current = null;
        }}
        className="inline-flex min-h-11 cursor-pointer items-center rounded text-ink underline underline-offset-2 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {t("mistake.action")}
      </button>
      <span className="pointer-coarse:hidden">{t("mistake.hint").replace("{keys}", KEYS)}</span>
      {report && <ReportMistakeDialog selected={report.selected} onClose={() => setReport(null)} />}
    </div>
  );
}
