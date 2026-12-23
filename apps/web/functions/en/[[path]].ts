// /en va uning ostidagi barcha sahifalar: meta teglar va haqiqiy 404 (../_lib/page.ts).
import { localePage } from "../_lib/page";

/** Sahifa HTML'i shu tilning teglari bilan. */
export const onRequestGet = localePage("en");

/** HEAD ham GET bilan bir xil holat kodini bersin. */
export const onRequestHead = onRequestGet;
