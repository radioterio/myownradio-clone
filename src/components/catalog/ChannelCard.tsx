"use client";

// One channel card <li> (catalog/grid.html). data-sid feeds the viewport-scoped
// now-playing poll on the grid.

import Link from "next/link";
import { channelArtwork, channelLink } from "@/lib/format/filters";
import type { Channel } from "@/lib/schemas/channel";
import { Cover } from "@/components/ui/Cover";
import { PlayOverlay } from "@/components/ui/PlayOverlay";
import { CardStats } from "./CardStats";
import { NowPlayingLine } from "./NowPlayingLine";

export function ChannelCard({
  channel,
  variant,
  onPatch,
}: {
  channel: Channel;
  variant: "standard" | "bookmarks";
  onPatch: (sid: number, patch: Partial<Channel>) => void;
}) {
  return (
    <li data-sid={channel.sid}>
      <div className="cover-section">
        <Cover src={channel.cover ? `${channelArtwork(channel.cover)}?size=200` : null}>
          <PlayOverlay channel={channel} />
        </Cover>
      </div>
      <div className="info-section">
        <NowPlayingLine nowPlaying={channel.now_playing} />
        <div className="stream-name">
          <Link href={channelLink(channel)}>{channel.name}</Link>
        </div>
        <CardStats channel={channel} variant={variant} onPatch={onPatch} />
      </div>
    </li>
  );
}
