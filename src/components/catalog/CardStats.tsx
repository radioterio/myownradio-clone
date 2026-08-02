"use client";

// The stats row on channel cards. Two legacy variants:
// - grid.html: shows `playbacks` with the FR_STREAM_PLAYED_TIMES tooltip
//   pluralized on listeners_count (legacy quirk — preserved)
// - grid-bookmarks.html: shows `listeners_count` with FR_COUNT_USERS_LISTENING

import { numberFilter } from "@/lib/format/filters";
import { pls } from "@/lib/i18n";
import { morTooltip } from "@/components/ui/attrs";
import { BookmarkHeart } from "@/components/ui/BookmarkHeart";
import type { Channel } from "@/lib/schemas/channel";

export function CardStats({
  channel,
  variant,
  onPatch,
}: {
  channel: Channel;
  variant: "standard" | "bookmarks";
  onPatch: (sid: number, patch: Partial<Channel>) => void;
}) {
  return (
    <div className="stats">
      {variant === "standard" ? (
        <span {...morTooltip(pls("FR_STREAM_PLAYED_TIMES", channel.listeners_count ?? 0))}>
          <i className="icon-hearing"></i>
          <span>{numberFilter(channel.playbacks)}</span>
        </span>
      ) : (
        <span {...morTooltip(pls("FR_COUNT_USERS_LISTENING", channel.listeners_count ?? 0))}>
          <i className="icon-hearing"></i>
          <span>{numberFilter(channel.listeners_count)}</span>
        </span>
      )}
      <span {...morTooltip(pls("FR_STREAM_BOOKMARKED_TIMES", channel.bookmarks_count ?? 0))}>
        <BookmarkHeart channel={channel} onPatch={onPatch} />
        <span>{numberFilter(channel.bookmarks_count)}</span>
      </span>
    </div>
  );
}
