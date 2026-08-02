import "server-only";
import type { z } from "zod";
import { ChannelsPageSchema, SuggestSchema } from "@/lib/schemas/channel";
import {
  ListenersCountSchema,
  NowPlayingOnChannelsSchema,
  ScheduleSchema,
} from "@/lib/schemas/schedule";
import { SelfSchema } from "@/lib/schemas/user";
import {
  RmCurrentTrackSchema,
  RmStreamTracksPageSchema,
  RmTracksPageSchema,
} from "@/lib/schemas/track";
import { StreamDetailSchema } from "@/lib/schemas/stream";

// The security boundary of the mirror proxy: only listed method+path pairs are
// forwarded upstream; the session cookie is attached only where `auth` is set.
export type ProxyRule = {
  method: "GET" | "POST";
  match: RegExp;
  kind: "json" | "stream" | "redirect" | "upload";
  /** kind "json": envelope.data is validated with this before relaying. */
  dataSchema?: z.ZodType<unknown>;
  /** Forward the secure_session cookie upstream. */
  auth?: boolean;
  /** Cache-Control for our response (default no-store). */
  cacheControl?: string;
  /**
   * Upstream statuses that are expected non-errors (relayed as a code:0
   * envelope without error logging) — e.g. radio-manager returns 409 when a
   * stream is not playing.
   */
  acceptStatuses?: number[];
};

export const PROXY_RULES: ProxyRule[] = [
  // --- polled / client-fetched JSON (M1) ---
  { method: "GET", match: /^\/api\/v2\/self$/, kind: "json", auth: true, dataSchema: SelfSchema },
  { method: "GET", match: /^\/api\/v2\/stats\/listeners$/, kind: "json", dataSchema: ListenersCountSchema },
  { method: "GET", match: /^\/api\/v2\/schedule\/onSelectedChannels$/, kind: "json", dataSchema: NowPlayingOnChannelsSchema },
  { method: "GET", match: /^\/api\/v2\/streams\/getSchedule$/, kind: "json", dataSchema: ScheduleSchema },
  { method: "GET", match: /^\/api\/v2\/channels\/suggest$/, kind: "json", dataSchema: SuggestSchema },
  { method: "GET", match: /^\/api\/v2\/streams\/getOne$/, kind: "json", auth: true, dataSchema: StreamDetailSchema },
  {
    method: "GET",
    match: /^\/api\/v2\/channels\/(popular|new|recent|category|tag|search|user|my|bookmarks)$/,
    kind: "json",
    auth: true, // my/bookmarks need it; harmless for public lists
    dataSchema: ChannelsPageSchema,
  },

  // --- uploads (multipart passthrough; XHR progress on the client) ---
  { method: "POST", match: /^\/api\/v2\/track\/upload$/, kind: "upload", auth: true },

  // --- radio-manager (Rust backend) ---
  {
    method: "GET",
    match: /^\/radio-manager\/api\/v0\/tracks\/$/,
    kind: "json",
    auth: true,
    dataSchema: RmTracksPageSchema,
  },
  {
    method: "GET",
    match: /^\/radio-manager\/api\/v0\/streams\/\d+\/tracks\/$/,
    kind: "json",
    auth: true,
    dataSchema: RmStreamTracksPageSchema,
  },
  {
    method: "GET",
    match: /^\/radio-manager\/api\/pub\/v0\/streams\/\d+\/current-track$/,
    kind: "json",
    dataSchema: RmCurrentTrackSchema,
    acceptStatuses: [404, 409], // stream stopped / nothing playing
  },
  {
    method: "GET",
    match: /^\/radio-manager\/api\/v0\/tracks\/\d+\/download$/,
    kind: "stream",
    auth: true,
  },

  // --- content passthrough ---
  {
    method: "GET",
    match: /^\/content\/(streamcovers|avatars)\/[^/]+$/,
    kind: "redirect", // upstream 302 to object storage, relayed verbatim
    cacheControl: "public, max-age=300",
  },
  { method: "GET", match: /^\/content\/m3u\/[^/]+\.m3u$/, kind: "stream", auth: true },
  { method: "GET", match: /^\/content\/audio\/\d+$/, kind: "stream", auth: true },
  { method: "GET", match: /^\/content\/trackinfo\/\d+$/, kind: "stream", auth: true },
];

export function findRule(method: string, pathname: string): ProxyRule | null {
  return (
    PROXY_RULES.find((r) => r.method === method && r.match.test(pathname)) ?? null
  );
}
