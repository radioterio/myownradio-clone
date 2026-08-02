"use client";

// The bookmark heart on cards/stats rows (ChannelListActions.bookmark +
// bookmarkIcon directive): PUT/DELETE bookmark, then mutate the LOCAL channel
// object only (no refetch) and show a toast with the channel name — errors show
// the API message verbatim.

import { htmlEscape } from "@/lib/text";
import { toast } from "@/lib/toast/toast";
import { toggleBookmark } from "@/lib/actions/bookmark";
import type { Channel } from "@/lib/schemas/channel";

export function BookmarkHeart({
  channel,
  onPatch,
}: {
  channel: Channel;
  onPatch: (sid: number, patch: Partial<Channel>) => void;
}) {
  const bookmarked = channel.bookmarked === true;

  const onClick = () => {
    void toggleBookmark(channel.sid, bookmarked).then((result) => {
      if (!result.ok) {
        toast.message(result.message);
        return;
      }
      if (bookmarked) {
        toast.message(`<b>${htmlEscape(channel.name)}</b> successfully removed from your bookmarks`);
        onPatch(channel.sid, {
          bookmarked: false,
          bookmarks_count: (channel.bookmarks_count ?? 1) - 1,
        });
      } else {
        toast.message(`<b>${htmlEscape(channel.name)}</b> successfully added to your bookmarks`);
        onPatch(channel.sid, {
          bookmarked: true,
          bookmarks_count: (channel.bookmarks_count ?? 0) + 1,
        });
      }
    });
  };

  // bookmarkIcon directive: icon-heart when bookmarked, icon-heart-o otherwise.
  return (
    <i
      className={`${bookmarked ? "icon-heart" : "icon-heart-o"} hoverable`}
      onClick={onClick}
    ></i>
  );
}
