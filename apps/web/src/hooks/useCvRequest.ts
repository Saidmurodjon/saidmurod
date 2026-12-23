// CV so'rovini aloqa xabari sifatida yuboradi: u admin paneldagi "Xabarlar"ga
// tushadi, email bildirishnomasi va spam chegarasi ham o'sha yerda tayyor.
import { useState } from "react";
import { API_BASE_URL } from "../config";

export type CvRequestStatus = "idle" | "sending" | "success" | "error" | "limited";

export function useCvRequest() {
  const [status, setStatus] = useState<CvRequestStatus>("idle");

  async function send(message: { name: string; email: string; subject: string; message: string }) {
    setStatus("sending");
    try {
      const res = await fetch(`${API_BASE_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(message),
      });
      setStatus(res.ok ? "success" : res.status === 429 ? "limited" : "error");
    } catch {
      setStatus("error");
    }
  }

  return { status, send };
}
