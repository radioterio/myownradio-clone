"use client";

// The channel card grid (catalog/grid.html / grid-bookmarks.html):
// .new-stream-catalog-badge > ul.new-stream-catalog with infinite scroll,
// viewport-scoped now-playing polling, and the .end-of-list marker.

import { useRef } from "react";
import { useInfiniteScroll } from "@/lib/hooks/useInfiniteScroll";
import { useNowPlayingPoll } from "@/lib/hooks/useNowPlayingPoll";
import type { Channel } from "@/lib/schemas/channel";
import { ChannelCard } from "./ChannelCard";

export function ChannelGrid({
  items,
  variant,
  busy,
  end,
  empty,
  onLoad,
  onPatch,
}: {
  items: Channel[];
  variant: "standard" | "bookmarks";
  busy: boolean;
  end: boolean;
  empty: boolean;
  onLoad: () => void;
  onPatch: (sid: number, patch: Partial<Channel>) => void;
}) {
  const listRef = useRef<HTMLUListElement | null>(null);

  useInfiniteScroll(listRef, onLoad, busy || end);
  useNowPlayingPoll(listRef, onPatch);

  // grid-bookmarks.html renders only bookmarked channels (ng-if).
  const visible = variant === "bookmarks" ? items.filter((c) => c.bookmarked === true) : items;

  return (
    <div className="new-stream-catalog-badge">
      <ul className="new-stream-catalog" ref={listRef}>
        {visible.map((channel) => (
          <ChannelCard key={channel.sid} channel={channel} variant={variant} onPatch={onPatch} />
        ))}
      </ul>
      {end && !empty ? <div className="end-of-list"></div> : null}
    </div>
  );
}
