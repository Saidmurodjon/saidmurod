// Telegram orqali kirish: serverdan bir martalik havola va kod olinadi, odam uni
// botda tasdiqlaydi, sahifa esa natijani har 2 soniyada so'rab turadi.
import { useCallback, useEffect, useRef, useState } from "react";
import type { AuthUser, TelegramLoginStart } from "@saidmurod/shared";
import { AuthError, authRequest, readUser, toAuthErrorCode, type AuthErrorCode } from "../components/auth/authApi";

const POLL_MS = 2000;

function parseSession(data: unknown): TelegramLoginStart {
  const value = (typeof data === "object" && data !== null ? data : {}) as Record<string, unknown>;
  const { nonce, code, url, ttlSec } = value;
  if (typeof nonce !== "string" || typeof url !== "string" || typeof ttlSec !== "number" || !/^https:\/\/t\.me\//.test(url)) {
    throw new AuthError("server");
  }
  return { nonce, code: String(code ?? ""), url, ttlSec };
}

export function useAuthTelegram(onSignedIn: (user: AuthUser) => void) {
  const [starting, setStarting] = useState(false);
  const [session, setSession] = useState<TelegramLoginStart | null>(null);
  const [error, setError] = useState<AuthErrorCode | null>(null);
  // So'rov halqasi sahifa har chizilganda qayta boshlanmasin.
  const onSignedInRef = useRef(onSignedIn);
  useEffect(() => {
    onSignedInRef.current = onSignedIn;
  });
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const start = useCallback(async () => {
    setError(null);
    setStarting(true);
    // Oyna bosish paytida ochiladi, manzil keyin qo'yiladi: javobdan keyin
    // ochilsa brauzer uni popup deb bloklaydi.
    const popup = window.open("", "_blank");
    try {
      const next = parseSession(await authRequest("POST", "/telegram/start", {}));
      if (!mountedRef.current) {
        popup?.close();
        return;
      }
      if (popup) {
        popup.opener = null;
        popup.location.href = next.url;
      }
      setSession(next);
    } catch (e) {
      popup?.close();
      setError(toAuthErrorCode(e));
    } finally {
      setStarting(false);
    }
  }, []);

  const cancel = useCallback(() => setSession(null), []);

  useEffect(() => {
    if (!session) return;
    const { nonce, ttlSec } = session;
    const deadline = Date.now() + ttlSec * 1000;
    let stopped = false;
    let timer = 0;

    function fail(code: AuthErrorCode) {
      setSession(null);
      setError(code);
    }

    async function poll() {
      if (Date.now() > deadline) {
        fail("expired");
        return;
      }
      try {
        const user = readUser(await authRequest("POST", "/telegram/poll", { nonce }));
        if (stopped) return;
        if (user) {
          onSignedInRef.current(user);
          return;
        }
      } catch (e) {
        if (stopped) return;
        const code = toAuthErrorCode(e);
        // Tarmoq uzilishi yoki limit vaqtinchalik: muddat tugaguncha davom etadi.
        if (code !== "network" && code !== "too_many") {
          fail(code);
          return;
        }
      }
      timer = window.setTimeout(() => void poll(), POLL_MS);
    }

    timer = window.setTimeout(() => void poll(), POLL_MS);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [session]);

  return { starting, session, error, start, cancel };
}
