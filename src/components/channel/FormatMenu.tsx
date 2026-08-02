"use client";

// The gear "Audio Format" panel on the channel page (single-stream.html):
// aac+/mp3 bitrates (current format highlighted) + m3u external-player link.

import { useRef, useState } from "react";
import { channelKey } from "@/lib/format/filters";
import { trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
import { useOutsideClick } from "@/lib/hooks/useOutsideClick";
import { usePlayerOptional } from "@/lib/player/context";
import { FORMATS_LIST } from "@/lib/player/format";
import { morTooltip } from "@/components/ui/attrs";
import type { StreamDetail } from "@/lib/schemas/stream";

export function FormatMenu({ channel }: { channel: StreamDetail }) {
  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLLIElement | null>(null);
  const player = usePlayerOptional();

  useOutsideClick(ref, () => setShown(false));

  const format = player?.format ?? "mp3_128k";

  return (
    <li ref={ref}>
      <i
        className={shown ? "icon-settings shown" : "icon-settings"}
        onClick={() => setShown((s) => !s)}
        {...morTooltip(trs("FR_SETTINGS"))}
      ></i>
      {shown ? (
        <div className="settings-badge">
          <h3>
            <T k="FR_PLAYER_AUDIO_FORMAT" />
          </h3>
          <h4 className="format">aac+</h4>
          <ul className="formats">
            {FORMATS_LIST.aac.map((f) => (
              <li
                key={f.key}
                className={format === f.key ? "current" : undefined}
                onClick={() => player?.setDefaultFormat(f.key)}
              >
                {f.bitrate}
              </li>
            ))}
          </ul>
          <div style={{ height: 4 }}></div>
          <h4 className="format">mp3</h4>
          <ul className="formats">
            {FORMATS_LIST.mp3.map((f) => (
              <li
                key={f.key}
                className={format === f.key ? "current" : undefined}
                onClick={() => player?.setDefaultFormat(f.key)}
              >
                {f.bitrate}
              </li>
            ))}
          </ul>
          <div style={{ height: 4 }}></div>
          <h4 className="format">m3u</h4>
          <ul className="formats">
            <li>
              <a target="_self" href={`/content/m3u/${channelKey(channel)}.m3u`}>
                <T k="FR_PLAYER_OPEN_EXTERNAL" />
              </a>
            </li>
          </ul>
        </div>
      ) : null}
    </li>
  );
}
