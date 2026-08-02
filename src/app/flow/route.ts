import type { NextRequest } from "next/server";
import { env } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PLAY_FORMATS = new Set([
  "mp3_128k",
  "mp3_256k",
  "mp3_320k",
  "aacplus_24k",
  "aacplus_32k",
  "aacplus_64k",
  "aacplus_128k",
]);

// Headers the ICY demuxer reads on the client (IcyDemuxer.utils.ts).
const ICY_RESPONSE_HEADERS = ["content-type", "icy-metaint", "icy-name", "icy-metadata"];

/**
 * Audio stream passthrough. The legacy player fetches /flow same-origin with an
 * `icy-metadata: 1` request header; cross-origin hotlinking fails (preflight
 * OPTIONS -> 501 upstream), so we relay the stream — unbuffered — instead.
 */
export async function GET(request: NextRequest) {
  const s = request.nextUrl.searchParams.get("s");
  const f = request.nextUrl.searchParams.get("f");
  const clientId = request.nextUrl.searchParams.get("client_id");

  if (!s || !/^\d+$/.test(s)) return new Response("Bad request", { status: 400 });
  if (f && !PLAY_FORMATS.has(f)) return new Response("Bad request", { status: 400 });

  const url = new URL("/flow", env.LEGACY_BASE_URL);
  url.searchParams.set("s", s);
  if (f) url.searchParams.set("f", f);
  if (clientId) url.searchParams.set("client_id", clientId);

  const headers: Record<string, string> = {};
  const icyMetadata = request.headers.get("icy-metadata");
  if (icyMetadata) headers["icy-metadata"] = icyMetadata;

  let upstream: Response;
  try {
    upstream = await fetch(url, {
      headers,
      redirect: "follow", // upstream 302s to the actual streamer URL
      cache: "no-store",
      signal: request.signal, // browser abort tears down the upstream socket
    });
  } catch {
    return new Response("Upstream unavailable", { status: 502 });
  }

  if (!upstream.ok || !upstream.body) {
    return new Response("Upstream error", { status: 502 });
  }

  const out = new Headers({
    "cache-control": "no-store",
    "x-accel-buffering": "no",
  });
  for (const name of ICY_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) out.set(name, value);
  }

  return new Response(upstream.body, { status: 200, headers: out });
}
