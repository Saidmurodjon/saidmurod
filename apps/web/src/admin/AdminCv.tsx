// CV faylini boshqarish: bitta PDF yuklanadi, almashtiriladi yoki o'chiriladi.
import { useRef, useState, type ChangeEvent } from "react";
import type { CvInfo } from "@saidmurod/shared";
import { cvFileUrl, useCv } from "../hooks/useCv";
import { request } from "./blog/api";

const MAX_CV_BYTES = 10 * 1024 * 1024;
const outlineButton =
  "rounded-full border border-line-soft px-4 py-2 text-sm text-ink no-underline hover:border-accent hover:text-accent disabled:opacity-60";

export function AdminCv() {
  const { cv, failed, setCv } = useCv();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // Tozalanmasa, xatodan keyin aynan shu faylni qayta tanlash hodisa chiqarmaydi.
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_CV_BYTES) {
      setError("The file must be 10 MB or smaller.");
      return;
    }
    void run(async () => {
      const form = new FormData();
      form.append("file", file);
      setCv(await request<CvInfo>("/api/admin/cv", "PUT", form));
    });
  }

  function remove() {
    void run(async () => {
      await request("/api/admin/cv", "DELETE");
      setCv(null);
    });
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-medium text-ink">CV</h1>
      <div className="rounded-2xl bg-bg-raised p-5">
        {cv === undefined && !failed && <p className="text-muted">Loading…</p>}
        {failed && cv === undefined && <p className="text-muted">Could not load the current CV.</p>}
        {cv === null && <p className="text-muted">No CV yet. Upload a PDF and it appears on the CV page.</p>}
        {cv && (
          <p className="text-ink">
            Uploaded {new Date(cv.uploadedAt).toLocaleString()}
            <span className="text-muted"> · {(cv.size / 1024 / 1024).toFixed(2)} MB</span>
          </p>
        )}
        <input ref={inputRef} type="file" accept="application/pdf" aria-label="CV file" onChange={upload} className="hidden" />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
          >
            {busy ? "Working…" : cv ? "Replace PDF" : "Upload PDF"}
          </button>
          {cv && (
            <a href={cvFileUrl(cv)} target="_blank" rel="noreferrer" className={outlineButton}>
              View
            </a>
          )}
          {cv && !confirming && (
            <button type="button" disabled={busy} onClick={() => setConfirming(true)} className={outlineButton}>
              Delete
            </button>
          )}
          {cv && confirming && (
            <>
              <button type="button" disabled={busy} onClick={remove} className={outlineButton}>
                Yes, delete
              </button>
              <button type="button" disabled={busy} onClick={() => setConfirming(false)} className={outlineButton}>
                Cancel
              </button>
            </>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm text-[var(--pulse)]">
            {error}
          </p>
        )}
        <p className="mt-4 text-sm text-muted">PDF, up to 10 MB. The same file is shown in all three languages.</p>
      </div>
    </div>
  );
}
