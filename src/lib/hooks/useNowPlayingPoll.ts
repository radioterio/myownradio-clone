"use client";

// Port of the npRefresh directive (directives.player.js:49): every 10s (first
// tick 10s after mount, 5s retry when nothing is visible), collect the channels
// whose list items intersect the viewport, batch their sids into ONE
// onSelectedChannels call, and patch now_playing / listeners_count /
// bookmarks_count in place (missing ids → now_playing "").

import { useEffect, type RefObject } from "react";
import { apiFetch } from "@/lib/api/client";
import type { NowPlayingOnChannels } from "@/lib/schemas/schedule";
import type { Channel } from "@/lib/schemas/channel";

export function useNowPlayingPoll(
  listRef: RefObject<HTMLElement | null>,
  onPatch: (sid: number, patch: Partial<Channel>) => void,
) {
  useEffect(() => {
    let timer: number | null = null;
    let cancelled = false;

    const operate = () => {
      if (cancelled) return;
      const list = listRef.current;
      const visibleSids: number[] = [];
      if (list) {
        for (const child of Array.from(list.children)) {
          const rect = child.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight) {
            const sid = Number((child as HTMLElement).dataset.sid);
            if (Number.isFinite(sid)) visibleSids.push(sid);
          }
        }
      }

      if (visibleSids.length === 0) {
        timer = window.setTimeout(operate, 5000);
        return;
      }

      apiFetch<NowPlayingOnChannels>(
        `/api/v2/schedule/onSelectedChannels?stream_ids=${visibleSids.join(",")}`,
      )
        .then((data) => {
          if (cancelled) return;
          for (const sid of visibleSids) {
            const entry = data[String(sid)];
            if (entry !== undefined) {
              onPatch(sid, {
                now_playing: entry.artist?.length ? `${entry.artist} - ${entry.title}` : entry.title,
                listeners_count: entry.listeners_count,
                bookmarks_count: entry.bookmarks_count,
              });
            } else {
              onPatch(sid, { now_playing: "" });
            }
          }
        })
        .catch(() => undefined)
        .finally(() => {
          if (!cancelled) timer = window.setTimeout(operate, 10000);
        });
    };

    timer = window.setTimeout(operate, 10000);
    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [listRef, onPatch]);
}
