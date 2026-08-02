// Ports of the legacy Angular filters/helpers used across templates.

import { tr, trs } from "@/lib/i18n";
import type { Channel } from "@/lib/schemas/channel";

type ChannelLike = Pick<Channel, "sid"> & { permalink?: string | null };

/** channelArtwork filter: bare cover filename → same-origin cover URL. */
export function channelArtwork(cover: string): string {
  return `/content/streamcovers/${cover}`;
}

export function avatarArtwork(avatar: string): string {
  return `/content/avatars/${avatar}`;
}

/** channelKey filter: permalink when set, else sid. */
export function channelKey(channel: ChannelLike): string {
  return channel.permalink || String(channel.sid);
}

/** channelLink filter. */
export function channelLink(channel: ChannelLike): string {
  return `/streams/${channelKey(channel)}`;
}

export function userProfileLink(user: { uid: number; permalink?: string | null }): string {
  return `/user/${user.permalink || String(user.uid)}`;
}

/** Legacy `escape` template filter is window.encodeURI (filters.js). */
export const escapeFilter = encodeURI;

/** nl2br helper (functions.js). */
export function nl2br(source: string): string {
  return source.replace(/\n/g, "<br>");
}

/** humanTime filter (site.js): ms → "N days N hours N minutes" via i18n. */
export function humanTime(ms: number): string {
  const totalSeconds = Math.trunc(Math.abs(ms / 1000));
  const days = Math.trunc(totalSeconds / 86400);
  const hours = Math.trunc(totalSeconds / 3600) % 24;
  const minutes = Math.trunc(totalSeconds / 60) % 60;
  const key = ms < 0 ? "FR_HUMAN_TIME_OVERUSED" : "FR_HUMAN_TIME_FORMAT";
  return trs(key, { days, hours, minutes });
}

/** bytes filter (site.js): 1024-based units from the FR_BYTES_METRICS catalog. */
export function bytesFilter(bytes: number, precision = 1): string {
  if (isNaN(bytes) || !isFinite(bytes)) return "-";
  const units = tr("FR_BYTES_METRICS");
  const number = Math.floor(Math.log(bytes) / Math.log(1024));
  const unit = Array.isArray(units) ? String(units[number] ?? "") : "";
  return `${(bytes / Math.pow(1024, Math.floor(number))).toFixed(precision)} ${unit}`;
}

/** Angular `date:'mediumDate'` (en-US): "Jan 1, 2030". */
export function mediumDate(epochMs: number): string {
  return new Date(epochMs).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Angular `number` filter: thousands separators. */
export function numberFilter(n: number | undefined): string {
  return (n ?? 0).toLocaleString("en-US");
}

/** msToTime filter: milliseconds → h:mm:ss / m:ss. */
export function msToTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);
  const two = (n: number) => String(n).padStart(2, "0");
  return hours > 0 ? `${hours}:${two(minutes)}:${two(seconds)}` : `${minutes}:${two(seconds)}`;
}
