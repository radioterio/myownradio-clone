"use client";

// Channel page orchestrator (ChannelView + single-stream.html): owns the
// patchable channel/similar state and the adaptive schedule poll.

import { useCallback, useState } from "react";
import { nl2br } from "@/lib/format/filters";
import { useSchedulePoll } from "@/lib/hooks/useSchedulePoll";
import type { Channel } from "@/lib/schemas/channel";
import type { StreamDetail } from "@/lib/schemas/stream";
import type { z } from "zod";
import type { StreamOwnerSchema } from "@/lib/schemas/stream";

type StreamOwner = z.infer<typeof StreamOwnerSchema>;
import { HashtagPills } from "./HashtagPills";
import { SimilarStreams } from "./SimilarStreams";
import { StreamInfoHeader } from "./StreamInfoHeader";
import { TimelineStrip } from "./TimelineStrip";

export function StreamPage({
  initialChannel,
  owner,
  initialSimilar,
}: {
  initialChannel: StreamDetail;
  owner: StreamOwner | undefined;
  initialSimilar: StreamDetail[];
}) {
  const [channel, setChannel] = useState(initialChannel);
  const [similar, setSimilar] = useState(initialSimilar);
  const schedule = useSchedulePoll(channel.sid);

  const patchChannel = useCallback((sid: number, patch: Partial<Channel>) => {
    setChannel((prev) => (prev.sid === sid ? { ...prev, ...patch } : prev));
  }, []);

  const patchSimilar = useCallback((sid: number, patch: Partial<Channel>) => {
    setSimilar((prev) => prev.map((s) => (s.sid === sid ? { ...s, ...patch } : s)));
  }, []);

  return (
    <div>
      <StreamInfoHeader channel={channel} owner={owner} onPatch={patchChannel} />
      {channel.cover_background ? (
        // Legacy emits this inline override verbatim (single-stream.html:114).
        <style>{`.timeline-track { background-color: ${channel.cover_background} !important; }`}</style>
      ) : null}
      <div className="fixed-width">
        <div className="container-padding">
          <TimelineStrip schedule={schedule} />
          {channel.hashtags ? <HashtagPills hashtags={channel.hashtags} /> : null}
          <div
            className="info"
            dangerouslySetInnerHTML={{ __html: nl2br(channel.info ?? "") }}
          />
        </div>
      </div>
      <div className="fixed-width">
        <SimilarStreams items={similar} onPatch={patchSimilar} />
      </div>
    </div>
  );
}
