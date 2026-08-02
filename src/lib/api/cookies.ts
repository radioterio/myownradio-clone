import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "./legacy-fetch";

const THIRTY_DAYS = 30 * 24 * 60 * 60;

/**
 * Mirror the upstream `secure_session` cookie onto our domain.
 * Callable only from Server Actions / Route Handlers (cookie mutation).
 *
 * Legacy sets it without httpOnly, but no legacy client code ever reads the
 * cookie from JS (verified) — so we harden with httpOnly at zero parity cost.
 */
export async function applySessionCookies(setCookies: string[]): Promise<boolean> {
  const entry = setCookies.find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  if (!entry) return false;

  const value = entry.slice(SESSION_COOKIE.length + 1).split(";")[0];
  if (!value) return false;

  const store = await cookies();
  store.set(SESSION_COOKIE, value, {
    path: "/",
    maxAge: THIRTY_DAYS,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
  return true;
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
