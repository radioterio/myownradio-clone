"use client";

// The per-row preview button (legacy <preview> directive). mousedown (not
// click) so it doesn't disturb the row selection; starting a preview stops the
// radio player.

import { useEffect, useState } from "react";
import { trs } from "@/lib/i18n";
import { preview } from "@/lib/preview";
import { usePlayerOptional } from "@/lib/player/context";
import { morTooltip } from "@/components/ui/attrs";

export function TrackPreviewButton({ tid }: { tid: number }) {
  const player = usePlayerOptional();
  const [previewingTid, setPreviewingTid] = useState<number | null>(null);

  useEffect(() => preview.subscribe(setPreviewingTid), []);

  const isThis = previewingTid === tid;

  return (
    <span
      className="only-first-element"
      {...morTooltip(trs("FR_PLAYER_CLICK_TO_REVIEW"))}
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        preview.toggle(tid, () => player?.stopChannel());
      }}
    >
      <i className={isThis ? "icon-pause-circle-fill" : "icon-play-circle-fill"}></i>
    </span>
  );
}
