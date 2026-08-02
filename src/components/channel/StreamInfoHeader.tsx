"use client";

// The dark channel header band (.stream-info in single-stream.html): blurred
// cover background, 192px cover, tools rail, thin-caps name, owner line, stats,
// and the play frame.

import Link from "next/link";
import { channelArtwork, numberFilter, userProfileLink } from "@/lib/format/filters";
import { streamBookmarkedTimes, streamPlayedTimes } from "@/lib/text";
import { morTooltip } from "@/components/ui/attrs";
import { useAccount } from "@/components/shell/AccountProvider";
import { BookmarkHeart } from "@/components/ui/BookmarkHeart";
import { Cover } from "@/components/ui/Cover";
import type { Channel } from "@/lib/schemas/channel";
import type { StreamDetail } from "@/lib/schemas/stream";
import { BgGradient } from "./BgGradient";
import { FormatMenu } from "./FormatMenu";
import { NowPlayingFrame } from "./NowPlayingFrame";

export function StreamInfoHeader({
  channel,
  owner,
  onPatch,
}: {
  channel: StreamDetail;
  owner: StreamDetail["owner"];
  onPatch: (sid: number, patch: Partial<Channel>) => void;
}) {
  const account = useAccount();
  const isOwner = account.user?.uid === channel.uid;

  return (
    <div
      className="stream-info"
      style={
        channel.cover_background ? { backgroundColor: channel.cover_background } : undefined
      }
    >
      {channel.cover ? <BgGradient imageUrl={channelArtwork(channel.cover)} /> : null}

      <div className="fixed-width">
        <div id="controls">
          <Cover
            dark
            src={channel.cover ? `${channelArtwork(channel.cover)}?size=192` : null}
          />
          <div className="about">
            <div className="tools">
              <ul className="icons">
                {isOwner ? (
                  <>
                    <li>
                      <Link href={`/profile/edit-stream/${channel.sid}`}>
                        <i
                          className="icon-mode-edit"
                          {...morTooltip("Edit station information")}
                        ></i>
                      </Link>
                    </li>
                    <li>
                      <Link href={`/profile/streams/${channel.sid}`}>
                        <i
                          className="icon-toc"
                          {...morTooltip("Edit station tracklist")}
                        ></i>
                      </Link>
                    </li>
                    <li className="vertical-separator"></li>
                  </>
                ) : null}
                <FormatMenu channel={channel} />
              </ul>
            </div>
            <div className="name">{channel.name.toUpperCase()}</div>
            <div className="owner">
              <i className="icon-user right-padded"></i>{" "}
              {owner ? (
                // userProfileName filter: name || login
                <Link href={userProfileLink(owner)}>{owner.name || owner.login || ""}</Link>
              ) : null}
            </div>
            <div className="stats">
              <span {...morTooltip(streamPlayedTimes(channel.listeners_count ?? 0))}>
                <i className="icon-hearing"></i>{" "}
                <span>{numberFilter(channel.playbacks)}</span>
              </span>
              <span
                {...morTooltip(streamBookmarkedTimes(channel.bookmarks_count ?? 0))}
              >
                <BookmarkHeart channel={channel} onPatch={onPatch} />
                <span>{numberFilter(channel.bookmarks_count)}</span>
              </span>
            </div>
            <NowPlayingFrame channel={channel} />
          </div>
        </div>
      </div>
    </div>
  );
}
