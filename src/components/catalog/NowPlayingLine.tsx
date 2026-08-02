// The now-playing line on channel cards (catalog/grid.html).
import { morTooltip } from "@/components/ui/attrs";

export function NowPlayingLine({ nowPlaying }: { nowPlaying: string | undefined }) {
  return (
    <div className="now-playing" {...morTooltip(nowPlaying ?? "")}>
      <i className="icon-music"></i> {nowPlaying}
    </div>
  );
}
