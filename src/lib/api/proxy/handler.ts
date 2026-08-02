import "server-only";
import type { NextRequest } from "next/server";
import { env } from "@/lib/env";
import { EnvelopeSchema } from "@/lib/schemas/envelope";
import { SESSION_COOKIE } from "../legacy-fetch";
import { findRule, type ProxyRule } from "./allowlist";

const PASSTHROUGH_HEADERS = ["content-type", "content-disposition", "content-length"];

function upstreamUrl(request: NextRequest): URL {
  const url = new URL(request.nextUrl.pathname, env.LEGACY_BASE_URL);
  url.search = request.nextUrl.search;
  return url;
}

function upstreamHeaders(request: NextRequest, rule: ProxyRule): HeadersInit {
  const headers: Record<string, string> = {};
  if (rule.auth) {
    const session = request.cookies.get(SESSION_COOKIE)?.value;
    if (session) headers["cookie"] = `${SESSION_COOKIE}=${session}`;
  }
  return headers;
}

export async function proxyRequest(request: NextRequest): Promise<Response> {
  const pathname = request.nextUrl.pathname;
  const rule = findRule(request.method, pathname);
  if (!rule) return new Response("Not found", { status: 404 });

  const url = upstreamUrl(request);
  const headers = upstreamHeaders(request, rule);

  if (rule.kind === "redirect") {
    const upstream = await fetch(url, {
      headers,
      redirect: "manual",
      cache: "no-store",
      signal: request.signal,
    });
    const location = upstream.headers.get("location");
    if (upstream.status >= 300 && upstream.status < 400 && location) {
      return new Response(null, {
        status: upstream.status,
        headers: {
          location,
          "cache-control": rule.cacheControl ?? "no-store",
        },
      });
    }
    // Upstream answered directly (e.g. error page) — relay minimally.
    return new Response(upstream.body, { status: upstream.status });
  }

  if (rule.kind === "upload") {
    // Buffer the multipart body (sets content-length — chunked bodies trip the
    // legacy PHP/nginx stack) and relay the JSON envelope verbatim.
    const body = await request.blob();
    const uploadHeaders = new Headers(headers);
    const contentType = request.headers.get("content-type");
    if (contentType) uploadHeaders.set("content-type", contentType);
    const upstreamResponse = await fetch(url, {
      method: "POST",
      headers: uploadHeaders,
      body,
      cache: "no-store",
      signal: request.signal,
    });
    const text = await upstreamResponse.text();
    return new Response(text, {
      status: upstreamResponse.status,
      headers: {
        "content-type": upstreamResponse.headers.get("content-type") ?? "application/json",
        "cache-control": "no-store, private",
      },
    });
  }

  const upstream = await fetch(url, {
    headers,
    redirect: "follow",
    cache: "no-store",
    signal: request.signal,
  });

  if (rule.kind === "stream") {
    const out = new Headers({ "cache-control": rule.cacheControl ?? "no-store, private" });
    for (const name of PASSTHROUGH_HEADERS) {
      const value = upstream.headers.get(name);
      if (value) out.set(name, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers: out });
  }

  // kind === "json": validate envelope (+ data on success) before relaying.
  const errorEnvelope = (message: string) =>
    Response.json(
      { code: 0, message, data: null },
      { headers: { "cache-control": "no-store, private" } },
    );

  if (upstream.status !== 200) {
    if (rule.acceptStatuses?.includes(upstream.status)) {
      // Expected non-error (e.g. "nothing playing") — quiet code:0 envelope.
      return errorEnvelope("Not available");
    }
    console.error(`[proxy] HTTP ${upstream.status} for ${pathname}`);
    return errorEnvelope("Invalid response");
  }

  let raw: unknown;
  try {
    raw = await upstream.json();
  } catch {
    console.error(`[proxy] non-JSON body for ${pathname}`);
    return errorEnvelope("Invalid response");
  }

  const envelope = EnvelopeSchema.safeParse(raw);
  if (!envelope.success) {
    console.error(`[proxy] bad envelope for ${pathname}`);
    return errorEnvelope("Invalid response");
  }

  if (envelope.data.code === 1 && rule.dataSchema) {
    const data = rule.dataSchema.safeParse(envelope.data.data);
    if (!data.success) {
      console.error(
        `[proxy] schema mismatch for ${pathname}:`,
        data.error.issues.slice(0, 5),
      );
      return errorEnvelope("Invalid response");
    }
  }

  // Relay the original envelope verbatim (client re-checks `code` like legacy $api).
  return Response.json(raw, {
    headers: { "cache-control": rule.cacheControl ?? "no-store, private" },
  });
}
