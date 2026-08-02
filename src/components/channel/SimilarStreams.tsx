"use client";

// The "SIMILAR RADIO STATIONS" section (single-stream.html:127-149) with the
// same viewport-scoped now-playing polling as catalog grids.

import Link from "next/link";
import { useRef } from "react";
import { channelArtwork, channelLink } from "@/lib/format/filters";
import { T } from "@/lib/i18n/T";
import { useNowPlayingPoll } from "@/lib/hooks/useNowPlayingPoll";
import type { Channel } from "@/lib/schemas/channel";
import type { StreamDetail } from "@/lib/schemas/stream";
import { Cover } from "@/components/ui/Cover";
import { PlayOverlay } from "@/components/ui/PlayOverlay";
import { TagList } from "./HashtagPills";

export function SimilarStreams({
  items,
  onPatch,
}: {
  items: StreamDetail[];
  onPatch: (sid: number, patch: Partial<Channel>) => void;
}) {
  const listRef = useRef<HTMLUListElement | null>(null);
  useNowPlayingPoll(listRef, onPatch);

  if (items.length === 0) return null;

  return (
    <div className="similar-streams-wrapper">
      <div className="title">
        <T k="FR_SIMILAR_CHANNELS" filter="uppercase" />
      </div>
      <ul className="similar-streams" ref={listRef}>
        {items.map((stream) => (
          <SimilarStreamRow key={stream.sid} stream={stream} />
        ))}
      </ul>
    </div>
  );
}

function SimilarStreamRow({ stream }: { stream: StreamDetail }) {
  return (
    <li data-sid={stream.sid}>
      <Cover src={stream.cover ? `${channelArtwork(stream.cover)}?size=64` : null}>
        <PlayOverlay channel={stream} />
      </Cover>
      <div className="info">
        <div className="title">
          <Link href={channelLink(stream)}>{stream.name.toUpperCase()}</Link>
        </div>
        <div className="now-playing">
          <i className="icon-music"></i> {stream.now_playing}
        </div>
        {stream.hashtags ? <TagList hashtags={stream.hashtags} /> : null}
      </div>
    </li>
  );
}
