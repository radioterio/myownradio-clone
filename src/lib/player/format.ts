"use client";

// Port of mor.tools.defaults.ang.js: audio format persisted in cookie "af"
// (default mp3_128k, 365 days, path /).

import type { PlayFormat } from "./models";
import { PlayFormat as PlayFormatSchema } from "./models";

export const FORMATS_LIST = {
  aac: [
    { key: "aacplus_24k", bitrate: "24K" },
    { key: "aacplus_32k", bitrate: "32K" },
    { key: "aacplus_64k", bitrate: "64K" },
    { key: "aacplus_128k", bitrate: "128K" },
  ],
  mp3: [
    { key: "mp3_128k", bitrate: "128K" },
    { key: "mp3_256k", bitrate: "256K" },
    { key: "mp3_320k", bitrate: "320K" },
  ],
} as const;

export function readFormatCookie(): PlayFormat {
  if (typeof document === "undefined") return "mp3_128k";
  const match = document.cookie.match(/(?:^|;\s*)af=([^;]*)/);
  const parsed = PlayFormatSchema.safeParse(match?.[1]);
  return parsed.success ? parsed.data : "mp3_128k";
}

export function writeFormatCookie(format: PlayFormat): void {
  const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `af=${format}; expires=${expires}; path=/`;
}
