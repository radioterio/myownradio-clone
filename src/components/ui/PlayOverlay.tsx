"use client";

// Port of the legacy <play> directive (player.js:164). The legacy DOM used a
// custom <play> element; we render a standard div with the .play class (the
// vendored CSS selectors are patched accordingly — see the header comment in
// application.css). Class "active" while this channel is the playing one.

import { observer } from "mobx-react-lite";
import { usePlayerOptional } from "@/lib/player/context";
import { morTooltip } from "@/components/ui/attrs";

export const PlayOverlay = observer(function PlayOverlay({ channel }: { channel: unknown }) {
  const player = usePlayerOptional();
  const sid = (channel as { sid?: number }).sid;
  const isThisPlaying = !!player && player.store.playingChannelId === sid;

  return (
    <div className={isThisPlaying ? "play active" : "play"}>
      <div className="play-pause">
        {!isThisPlaying ? (
          <div
            className="toggle"
            onClick={() => player?.playChannel(channel)}
            {...morTooltip("Play")}
          >
            <i className="icon-play-arrow"></i>
          </div>
        ) : (
          <div className="toggle" onClick={() => player?.stopChannel()} {...morTooltip("Play")}>
            <i className="icon-stop"></i>
          </div>
        )}
      </div>
    </div>
  );
});
