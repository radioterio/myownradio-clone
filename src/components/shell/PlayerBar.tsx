"use client";

// The bottom player bar — hard-coded in the legacy shell
// (application/tmpl/frontend/index.tmpl lines 145-178), bound to the MobX store.
// Renders only while playing (ng-if).

import { observer } from "mobx-react-lite";
import Link from "next/link";
import { channelArtwork, channelLink } from "@/lib/format/filters";
import { usePlayerOptional } from "@/lib/player/context";
import { morTooltip } from "@/components/ui/attrs";
import { FadeInImg } from "@/components/ui/Cover";

export const PlayerBar = observer(function PlayerBar() {
  const player = usePlayerOptional();
  if (!player) return null;

  const { store } = player;
  const channel = store.playingChannel;
  if (!store.isPlaying || !channel) return null;

  const href = channelLink(channel);

  return (
    <div
      className="player-container"
      style={
        channel.cover_background ? { backgroundColor: channel.cover_background } : undefined
      }
    >
      <div className="cool-player table">
        <div className="row">
          <div className="cell radio-cover">
            <Link href={href}>
              <div className="cover dark">
                {channel.cover ? (
                  <FadeInImg src={`${channelArtwork(channel.cover)}?size=64`} />
                ) : null}
              </div>
            </Link>
          </div>
          <div className="cell radio-title">
            <div className="title">
              <Link href={href}>{channel.name.toUpperCase()}</Link>
            </div>
          </div>
          <div className="cell track-title">
            <span>
              <span className="darker">{"ON AIR"}:</span>{" "}
              <span>{(store.trackTitle ?? "").toUpperCase()}</span>
            </span>
          </div>
          <div className="cell right-tools">
            <span className="play-stop hoverable" onClick={() => player.stopChannel()}>
              <i
                className={store.isPlaying ? "icon-stop2" : "icon-play"}
                {...morTooltip("Play / Stop")}
              ></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});
