import { useEffect, useRef, useState } from "react";

interface Snippet {
  filename: string;
  html: string;
}

// Three short snippets that cycle through, each highlighting a different
// facet of the same person (developer / energy auditor / researcher) rather
// than looping the same TS object forever.
const SNIPPETS: Snippet[] = [
  {
    filename: "profile.ts",
    html:
      '<span class="text-accent">const</span> engineer = {\n' +
      '  name: <span class="text-[var(--pulse)]">"Saidmurod Hamdam"</span>,\n' +
      '  roles: [<span class="text-[var(--pulse)]">"dev"</span>, <span class="text-[var(--pulse)]">"energy-auditor"</span>],\n' +
      '  stack: [<span class="text-[var(--pulse)]">"React"</span>, <span class="text-[var(--pulse)]">"Hono"</span>, <span class="text-[var(--pulse)]">"Python"</span>],\n' +
      '  focus: <span class="text-[var(--pulse)]">"code + energy"</span>,\n' +
      "};",
  },
  {
    filename: "audit.json",
    html:
      "{\n" +
      '  "facility": <span class="text-[var(--pulse)]">"Textile Plant #4"</span>,\n' +
      '  "voltageDrop": <span class="text-[var(--pulse)]">"1.8%"</span>,\n' +
      '  "status": <span class="text-[var(--pulse)]">"compliant"</span>\n' +
      "}",
  },
  {
    filename: "research.py",
    html:
      'df = load_grid_data(<span class="text-[var(--pulse)]">"substation_12"</span>)\n' +
      "stability_index = analyze(df)\n" +
      '<span class="text-muted"># => 0.97 (stable)</span>',
  },
];

export function CodeTypewriter() {
  const codeRef = useRef<HTMLElement | null>(null);
  const [reduceMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [filename, setFilename] = useState(SNIPPETS[0]!.filename);

  useEffect(() => {
    const el = codeRef.current;
    if (!el) return;
    if (reduceMotion) {
      el.innerHTML = SNIPPETS[0]!.html;
      return;
    }

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout>;
    let intervalId: ReturnType<typeof setInterval>;
    let index = 0;

    function typeLoop() {
      const snippet = SNIPPETS[index]!;
      const plain = snippet.html.replace(/<[^>]+>/g, "");
      setFilename(snippet.filename);
      let i = 0;
      intervalId = setInterval(() => {
        if (cancelled) return clearInterval(intervalId);
        i++;
        el!.textContent = plain.slice(0, i);
        if (i >= plain.length) {
          clearInterval(intervalId);
          el!.innerHTML = `${snippet.html}<span class="inline-block w-2 bg-accent animate-blink">&nbsp;</span>`;
          timeoutId = setTimeout(() => {
            let j = i;
            intervalId = setInterval(() => {
              if (cancelled) return clearInterval(intervalId);
              j--;
              el!.innerHTML = `${plain.slice(0, j)}<span class="inline-block w-2 bg-accent animate-blink">&nbsp;</span>`;
              if (j <= 0) {
                clearInterval(intervalId);
                index = (index + 1) % SNIPPETS.length;
                timeoutId = setTimeout(typeLoop, 500);
              }
            }, 12);
          }, 2600);
        }
      }, 26);
    }
    typeLoop();

    return () => {
      cancelled = true;
      clearInterval(intervalId);
      clearTimeout(timeoutId);
    };
  }, [reduceMotion]);

  return (
    <div aria-hidden="true" className="hidden flex-none w-80 overflow-hidden rounded-[20px] bg-bg-raised shadow-[var(--shadow)] xl:block">
      <div className="flex items-center gap-2 border-b border-line-soft px-3.5 py-2.5">
        <span className="h-1.5 w-1.5 rounded-full bg-muted opacity-40" />
        <span className="h-1.5 w-1.5 rounded-full bg-muted opacity-40" />
        <span className="h-1.5 w-1.5 rounded-full bg-muted opacity-40" />
        <span className="ml-1 font-mono text-xs text-muted">{filename}</span>
      </div>
      <pre className="m-0 min-h-[9.5rem] whitespace-pre-wrap px-[1.2rem] py-[1.1rem] font-mono text-[0.8rem] leading-7 text-ink">
        <code ref={codeRef} />
      </pre>
    </div>
  );
}
