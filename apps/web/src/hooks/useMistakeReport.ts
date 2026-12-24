// Xato haqidagi xabarni API'ga yuboradi. Aloqa formasidan alohida: bu yerda ism
// ham, email ham so'ralmaydi, chunki javob yozilmaydi.
import { useState } from "react";
import type { MistakeReport } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

export type MistakeReportStatus = "idle" | "sending" | "success" | "error" | "limited";

export function useMistakeReport() {
  const [status, setStatus] = useState<MistakeReportStatus>("idle");

  async function send(report: MistakeReport) {
    setStatus("sending");
    try {
      const res = await fetch(`${API_BASE_URL}/api/mistakes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(report),
      });
      setStatus(res.ok ? "success" : res.status === 429 ? "limited" : "error");
    } catch {
      setStatus("error");
    }
  }

  return { status, send };
}
