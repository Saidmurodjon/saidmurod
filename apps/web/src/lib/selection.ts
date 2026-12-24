// Belgilangan matn va uning atrofi: xato haqidagi xabarga qo'shiladi.
import { MISTAKE_LIMITS } from "@saidmurod/shared";

export interface SelectedText {
  quote: string;
  context?: string;
}

const squash = (text: string) => text.replace(/\s+/g, " ").trim();

/** Atrofdagi matn ham olinadi: bitta so'z sahifada ko'p marta uchrasa, qaysi biri ekani bilinsin. */
export function readSelection(): SelectedText | null {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;
  const quote = squash(selection.toString()).slice(0, MISTAKE_LIMITS.quote);
  if (!quote) return null;

  const node = selection.getRangeAt(0).startContainer;
  const element = node instanceof Element ? node : node.parentElement;
  const around = squash(element?.closest("p, li, h1, h2, h3, h4, td, blockquote, a, button, div")?.textContent ?? "");
  const start = Math.max(0, around.indexOf(quote) - 200);
  const context = around.slice(start, start + MISTAKE_LIMITS.context);
  return { quote, context: context && context !== quote ? context : undefined };
}
