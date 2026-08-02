import "server-only";
import { cookies } from "next/headers";
import type { z } from "zod";
import { env } from "@/lib/env";
import { EnvelopeSchema } from "@/lib/schemas/envelope";
import { phpFormEncode } from "./php-form";
import type { LegacyResult } from "./result";

export const SESSION_COOKIE = "secure_session";

export type LegacyRequest<T> = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  /** Absolute upstream path, e.g. "/api/v2/user/login". */
  path: string;
  query?: Record<string, string | number | boolean | undefined>;
  /** x-www-form-urlencoded body (PHP bracket notation). */
  form?: Record<string, unknown>;
  /** Multipart body for uploads; wins over `form`. */
  multipart?: FormData;
  dataSchema: z.ZodType<T, z.ZodTypeDef, unknown>;
  /** Default "no-store". Use revalidate only for public reference data. */
  cache?: "no-store" | { revalidate: number };
  /** Explicit session value; by default read from the request cookies. */
  session?: string | null;
  signal?: AbortSignal;
};

async function currentSession(): Promise<string | null> {
  try {
    const store = await cookies();
    return store.get(SESSION_COOKIE)?.value ?? null;
  } catch {
    // Outside a request scope (e.g. build-time) there are no cookies.
    return null;
  }
}

export async function legacyFetch<T>(req: LegacyRequest<T>): Promise<LegacyResult<T>> {
  const method = req.method ?? "GET";
  const url = new URL(req.path, env.LEGACY_BASE_URL);
  for (const [key, value] of Object.entries(req.query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }

  const session = req.session !== undefined ? req.session : await currentSession();

  const headers: Record<string, string> = {};
  // Forward ONLY the legacy session cookie — never the whole incoming header.
  if (session) headers["cookie"] = `${SESSION_COOKIE}=${session}`;

  let body: BodyInit | undefined;
  if (req.multipart) {
    body = req.multipart;
  } else if (req.form) {
    body = phpFormEncode(req.form);
    headers["content-type"] = "application/x-www-form-urlencoded;charset=utf-8";
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body,
      signal: req.signal,
      ...(req.cache === undefined || req.cache === "no-store"
        ? { cache: "no-store" as const }
        : { next: { revalidate: req.cache.revalidate } }),
    });
  } catch (error) {
    console.error(`[legacyFetch] network error ${method} ${url.pathname}:`, error);
    return { ok: false, kind: "network", message: "Network error", setCookies: [] };
  }

  const setCookies = res.headers.getSetCookie();

  if (res.status !== 200) {
    console.error(`[legacyFetch] HTTP ${res.status} for ${method} ${url.pathname}`);
    return { ok: false, kind: "http", status: res.status, message: `HTTP ${res.status}`, setCookies };
  }

  let raw: unknown;
  try {
    raw = await res.json();
  } catch {
    console.error(`[legacyFetch] non-JSON body for ${method} ${url.pathname}`);
    return { ok: false, kind: "decode", message: "Invalid response", setCookies };
  }

  const envelope = EnvelopeSchema.safeParse(raw);
  if (!envelope.success) {
    console.error(
      `[legacyFetch] bad envelope for ${method} ${url.pathname}:`,
      JSON.stringify(raw).slice(0, 500),
    );
    return { ok: false, kind: "decode", message: "Invalid response", setCookies };
  }

  if (envelope.data.code !== 1) {
    // Legacy errors are HTTP 200 + code 0; message is localized, may be HTML.
    return { ok: false, kind: "api", message: envelope.data.message, setCookies };
  }

  const data = req.dataSchema.safeParse(envelope.data.data);
  if (!data.success) {
    console.error(
      `[legacyFetch] schema mismatch for ${method} ${url.pathname}:`,
      data.error.issues.slice(0, 5),
      JSON.stringify(envelope.data.data)?.slice(0, 500),
    );
    return { ok: false, kind: "decode", message: "Invalid response", setCookies };
  }

  return { ok: true, data: data.data, message: envelope.data.message, setCookies };
}
