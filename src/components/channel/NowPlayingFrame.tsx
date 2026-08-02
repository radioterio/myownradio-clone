"use client";

// The big play/stop block on the channel page with the FR_BUFFERING /
// FR_NOW_PLAYING label and live ICY track title (single-stream.html:87-113).

import { observer } from "mobx-react-lite";
import { trs } from "@/lib/i18n";
import { usePlayerOptional } from "@/lib/player/context";
import { morTooltip } from "@/components/ui/attrs";
import type { StreamDetail } from "@/lib/schemas/stream";

export const NowPlayingFrame = observer(function NowPlayingFrame({
  channel,
}: {
  channel: StreamDetail;
}) {
  const player = usePlayerOptional();
  const isThisPlaying = !!player && player.store.playingChannelId === channel.sid;

  return (
    <div className="now-playing-frame">
      <div className="player">
        {!isThisPlaying ? (
          <div
            {...morTooltip("Play")}
            className="toggle"
            onClick={() => player?.playChannel(channel)}
          >
            <i className="icon-play-arrow"></i>
          </div>
        ) : (
          <>
            <div {...morTooltip("Stop")} className="toggle" onClick={() => player.stopChannel()}>
              <i className="icon-stop"></i>
            </div>
            <div>
              <div className="key overflow-hidden">
                <div className="left">
                  {player.store.isBuffering ? trs("FR_BUFFERING") : trs("FR_NOW_PLAYING")}
                </div>
              </div>
              <div className="value">{(player.store.trackTitle ?? "").toUpperCase()}</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
});
