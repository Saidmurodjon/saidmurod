// Tiptap asosidagi matn tahrirlagichi (ALTIV loyihasidagi RichTextEditor'dan moslangan).
// Alohida fayl, chunki React.lazy bilan yuklanadi va Tiptap ommaviy bundle'ga tushmaydi.
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link as LinkIcon, List, ListOrdered, Pilcrow, Quote, Redo2, SquareCode, Trash2, Undo2 } from "lucide-react";
import { imageProblem, uploadImage } from "./api";
import "./editor.css";

interface RichTextEditorProps {
  initialContent: string;
  // Tiptap HTML'ni o'zicha normallashtiradi; ota komponent solishtirish uchun shuni oladi.
  onReady: (html: string) => void;
  onChange: (html: string) => void;
  onBusyChange: (busy: boolean) => void;
  // Yuklashni sessiya tugagan holatda login'dan keyin takrorlaydi.
  withAuth: <T>(run: () => Promise<T>) => Promise<T>;
}

// javascript:, data: va boshqa sxemalar rad etiladi; sxemasiz manzil https deb olinadi.
function safeHref(value: string) {
  const url = value.trim();
  if (!url || /^[/#]/.test(url)) return url || null;
  // Brauzer sxema ichidagi bo'sh joylarni tashlab yuboradi, shuning uchun biz ham.
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url.replace(/\s/g, ""))?.[1].toLowerCase();
  if (!scheme) return `https://${url}`;
  return ["http", "https", "mailto", "tel"].includes(scheme) ? url : null;
}

// Boshqarilmaydigan komponent: matn Tiptap ichida yashaydi, o'zgarishlar tashqariga HTML bo'lib chiqadi.
export default function RichTextEditor({ initialContent, onReady, onChange, onBusyChange, withAuth }: RichTextEditorProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [linkUrl, setLinkUrl] = useState<string | null>(null);
  const insertRef = useRef<(files: File[], pos?: number) => void>(() => {});

  const editor = useEditor({
    extensions: [
      // Underline, strike, hr va H1/H4 toolbar'da yo'q, lekin eski matnlarda bo'lsa yo'qolmasligi kerak.
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
          isAllowedUri: (url, ctx) => ctx.defaultValidate(url) && safeHref(url) !== null,
        },
      }),
      Image.configure({ allowBase64: false }),
    ],
    content: initialContent,
    onUpdate: ({ editor: e }) => onChange(e.getHTML()),
    editorProps: {
      attributes: { class: "blog-rte", role: "textbox", "aria-label": "Maqola matni", "aria-multiline": "true" },
      handlePaste(_view, event) {
        const files = Array.from(event.clipboardData?.files ?? []).filter((f) => f.type.startsWith("image/"));
        // Word kabi dasturlar matn bilan birga uning rasmini ham beradi - bunda matn ustun.
        if (!files.length || event.clipboardData?.getData("text/plain")) return false;
        insertRef.current(files);
        return true;
      },
      handleDrop(view, event, _slice, moved) {
        const files = Array.from(event.dataTransfer?.files ?? []);
        if (moved || !files.length) return false;
        event.preventDefault();
        insertRef.current(files, view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos);
        return true;
      },
    },
  });

  // onCreate emas, effect: Tiptap "create" hodisasi bu yerda har doim ham yetib kelmadi.
  const reportReady = useRef(onReady);
  useEffect(() => {
    if (editor) reportReady.current(editor.getHTML());
  }, [editor]);

  useEffect(() => onBusyChange(uploading > 0), [uploading, onBusyChange]);

  // Hujjatga vaqtinchalik blob: rasm qo'yilmaydi - u saqlanib qolsa buzuq rasm bo'lardi.
  // Yuklash tugaguncha foydalanuvchi yozishda davom etadi, shuning uchun joy tranzaksiyalar bo'ylab kuzatiladi.
  async function insertImage(ed: Editor, file: File, at?: number) {
    const problem = imageProblem(file);
    if (problem) return setError(problem);
    let pos = at ?? ed.state.selection.to;
    const track = ({ transaction }: { transaction: { mapping: { map: (p: number) => number } } }) => {
      pos = transaction.mapping.map(pos);
    };
    ed.on("transaction", track);
    setUploading((n) => n + 1);
    try {
      const url = await withAuth(() => uploadImage(file));
      if (ed.isDestroyed) return;
      ed.chain().insertContentAt(pos, { type: "image", attrs: { src: url, alt: "" } }).run();
    } catch (err) {
      setError(`Rasm yuklanmadi: ${err instanceof Error ? err.message : file.name}`);
    } finally {
      ed.off("transaction", track);
      setUploading((n) => n - 1);
    }
  }

  insertRef.current = (files, pos) => {
    if (!editor) return;
    setError(null);
    // Teskari tartibda bitta joyga qo'yilsa, rasmlar tanlangan tartibda chiqadi.
    void (async () => {
      for (const file of [...files].reverse()) await insertImage(editor, file, pos);
    })();
  };

  if (!editor) return null;

  function applyLink(e: FormEvent) {
    e.preventDefault();
    if (!editor || linkUrl === null) return;
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!linkUrl.trim()) {
      chain.unsetLink().run();
    } else {
      const href = safeHref(linkUrl);
      if (!href) return setError("Bunday havola mumkin emas. http, https, mailto yoki tel ishlating.");
      if (editor.state.selection.empty && !editor.isActive("link")) {
        chain.insertContent({ type: "text", text: linkUrl.trim(), marks: [{ type: "link", attrs: { href } }] }).run();
      } else {
        chain.setLink({ href }).run();
      }
    }
    setError(null);
    setLinkUrl(null);
  }

  return (
    <div>
      {/* Havola va alt maydonlari ham yopishadi: uzun matnning o'rtasida ham ko'rinishi kerak. */}
      <div className="sticky top-[var(--adm-top-h)] z-10 overflow-hidden rounded-xl border border-line-soft bg-bg">
        <Toolbar editor={editor} onLink={() => setLinkUrl((v) => (v === null ? String(editor.getAttributes("link").href ?? "") : null))} onImage={() => fileInput.current?.click()} />
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          hidden
          onChange={(e) => {
            insertRef.current(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
        {linkUrl !== null && (
          <form onSubmit={applyLink} className="flex gap-2 border-b border-line-soft p-2">
            <input
              autoFocus
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setLinkUrl(null)}
              placeholder="https://… (bo'sh qolsa, havola olinadi)"
              aria-label="Havola manzili"
              className="min-w-0 flex-1 rounded-xl border border-line-soft bg-bg px-3 py-1.5 text-sm text-ink outline-none focus:border-accent"
            />
            <button type="submit" className="rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-[var(--pill-primary-ink)]">
              Qo'yish
            </button>
          </form>
        )}
        <AltBar editor={editor} />
      </div>
      <EditorContent editor={editor} />
      <div className="border-t border-line-soft py-2 text-xs text-muted" aria-live="polite">
        {uploading > 0 ? "Rasm yuklanmoqda…" : error ? <span className="text-[var(--pulse)]">{error}</span> : "Rasmni matnga sudrab tashlash yoki nusxalab qo'yish mumkin."}
      </div>
    </div>
  );
}

// Yopishib turadi: uzun matnda ham tugmalar ko'z oldida bo'lishi uchun.
function Toolbar({ editor, onLink, onImage }: { editor: Editor; onLink: () => void; onImage: () => void }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      paragraph: e.isActive("paragraph"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      link: e.isActive("link"),
      image: e.isActive("image"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      code: e.isActive("codeBlock"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();

  return (
    <div role="toolbar" aria-label="Matn uslubi" className="flex flex-wrap gap-0.5 bg-bg-raised p-1.5">
      <Tool label="Oddiy matn" active={s.paragraph} onClick={() => run().setParagraph().run()}><Pilcrow /></Tool>
      <Tool label="Sarlavha" active={s.h2} onClick={() => run().toggleHeading({ level: 2 }).run()}><Heading2 /></Tool>
      <Tool label="Kichik sarlavha" active={s.h3} onClick={() => run().toggleHeading({ level: 3 }).run()}><Heading3 /></Tool>
      <Tool label="Qalin" active={s.bold} onClick={() => run().toggleBold().run()}><Bold /></Tool>
      <Tool label="Kursiv" active={s.italic} onClick={() => run().toggleItalic().run()}><Italic /></Tool>
      <Tool label="Havola" active={s.link} disabled={s.image} onClick={onLink}><LinkIcon /></Tool>
      <Tool label="Ro'yxat" active={s.bullet} onClick={() => run().toggleBulletList().run()}><List /></Tool>
      <Tool label="Raqamli ro'yxat" active={s.ordered} onClick={() => run().toggleOrderedList().run()}><ListOrdered /></Tool>
      <Tool label="Iqtibos" active={s.quote} onClick={() => run().toggleBlockquote().run()}><Quote /></Tool>
      <Tool label="Kod" active={s.code} onClick={() => run().toggleCodeBlock().run()}><SquareCode /></Tool>
      <Tool label="Rasm qo'shish" onClick={onImage}><ImagePlus /></Tool>
      <Tool label="Bekor qilish" disabled={!s.canUndo} onClick={() => run().undo().run()}><Undo2 /></Tool>
      <Tool label="Qaytarish" disabled={!s.canRedo} onClick={() => run().redo().run()}><Redo2 /></Tool>
    </div>
  );
}

// mousedown bekor qilinadi, aks holda tugma bosilganda matndagi tanlov yo'qoladi.
function Tool({ label, active, disabled, onClick, children }: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center rounded-lg disabled:opacity-35 [&>svg]:h-4 [&>svg]:w-4 ${
        active ? "bg-[var(--pill-secondary-bg)] text-accent" : "text-muted hover:bg-bg hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

// Rasm tanlanganda chiqadi: alt matn ekran o'qigichlar va qidiruv tizimlari uchun.
function AltBar({ editor }: { editor: Editor }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({ image: e.isActive("image"), alt: String(e.getAttributes("image").alt ?? "") }),
  });
  if (!s.image) return null;
  return (
    <div className="flex items-center gap-2 border-b border-line-soft p-2">
      <label className="flex min-w-0 flex-1 items-center gap-2 text-sm text-muted">
        <span className="shrink-0">Rasm tavsifi</span>
        <input
          value={s.alt}
          onChange={(e) => editor.chain().updateAttributes("image", { alt: e.target.value }).run()}
          placeholder="Rasmda nima borligini yozing"
          className="min-w-0 flex-1 rounded-xl border border-line-soft bg-bg px-3 py-1.5 text-sm text-ink outline-none focus:border-accent"
        />
      </label>
      <Tool label="Rasmni olib tashlash" onClick={() => editor.chain().focus().deleteSelection().run()}>
        <Trash2 />
      </Tool>
    </div>
  );
}
