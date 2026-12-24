// Saqlanmagan matnning brauzerdagi zaxirasi. Har bir yozuv o'z kalitiga ega;
// localStorage to'lgan yoki yopiq bo'lsa (private rejim) tahrirlagich yiqilmasligi kerak.

export interface PostFields {
  title: string;
  excerpt: string;
  category: string;
  coverImage: string;
  content: string;
}

export interface StoredDraft extends PostFields {
  savedAt: number;
}

const keyFor = (id: string) => `saidmurod:blog-draft:${id}`;

// Buzilgan yozuv "zaxira yo'q" deb hisoblanadi.
export function readDraft(id: string): StoredDraft | null {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(keyFor(id)) ?? "null");
    if (!value || typeof value !== "object") return null;
    const draft = value as Record<string, unknown>;
    const complete = ["title", "category", "coverImage", "content"].every((k) => typeof draft[k] === "string");
    return complete ? (draft as unknown as StoredDraft) : null;
  } catch {
    return null;
  }
}

// false qaytsa, foydalanuvchiga zaxira olinmayotgani aytiladi.
export function writeDraft(id: string, fields: PostFields) {
  try {
    window.localStorage.setItem(keyFor(id), JSON.stringify({ ...fields, savedAt: Date.now() }));
    return true;
  } catch {
    return false;
  }
}

// Muvaffaqiyatli saqlashdan yoki ataylab voz kechishdan keyin chaqiriladi.
export function removeDraft(id: string) {
  try {
    window.localStorage.removeItem(keyFor(id));
  } catch {
    // localStorage yopiq bo'lsa o'chiradigan narsa ham yo'q.
  }
}
