import { useState } from "react";

const fieldClass =
  "w-full rounded-xl border border-line-soft bg-bg px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-accent";

// Add/remove chip editor for a string[] field (skills, research interests,
// ...) — type a value, Enter (or "Add") appends it as a chip; each chip has
// its own × to remove. Used by AdminProfessions.tsx and AdminResearch.tsx.
export function ChipListEditor({ values, onChange, placeholder }: { values: string[]; onChange: (values: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState("");

  function add() {
    const value = draft.trim();
    if (value && !values.includes(value)) {
      onChange([...values, value]);
    }
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5">
        {values.map((value) => (
          <span key={value} className="flex items-center gap-1.5 rounded-full bg-bg px-3 py-1 text-xs text-ink">
            {value}
            <button
              type="button"
              onClick={() => onChange(values.filter((v) => v !== value))}
              aria-label={`Olib tashlash: ${value}`}
              className="text-muted hover:text-[var(--pulse)]"
            >
              ×
            </button>
          </span>
        ))}
        {values.length === 0 && <span className="text-xs text-muted">Hali yo'q</span>}
      </div>
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder ?? "Yozib, Enter bosing"}
          className={fieldClass}
        />
        <button type="button" onClick={add} className="shrink-0 rounded-xl border border-line-soft px-3 text-sm text-ink hover:border-accent hover:text-accent">
          Qo'shish
        </button>
      </div>
    </div>
  );
}
