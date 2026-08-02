"use client";

// Port of the `schedule` directive (mor.stream.scheduler.js): poll
// streams/getSchedule; re-arm after each response with
// min(5000, currentTrack.duration + time_offset - position) — i.e. exactly at
// the track boundary, capped at 5s; on failure schedule=null and retry in 5s.

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api/client";
import type { Schedule } from "@/lib/schemas/schedule";

const DEFAULT_INTERVAL = 5000;

export function useSchedulePoll(sid: number | undefined): Schedule | null {
  const [schedule, setSchedule] = useState<Schedule | null>(null);

  useEffect(() => {
    if (sid === undefined) return;
    let timer: number | null = null;
    let cancelled = false;

    const update = () => {
      if (cancelled) return;
      apiFetch<Schedule>(`/api/v2/streams/getSchedule?stream_id=${sid}`)
        .then((response) => {
          if (cancelled) return;
          setSchedule(response);
          const currentTrack = response.tracks[response.current];
          const end = currentTrack
            ? currentTrack.duration + currentTrack.time_offset - response.position
            : DEFAULT_INTERVAL;
          timer = window.setTimeout(update, Math.min(DEFAULT_INTERVAL, end));
        })
        .catch(() => {
          if (cancelled) return;
          setSchedule(null);
          timer = window.setTimeout(update, DEFAULT_INTERVAL);
        });
    };

    update();
    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [sid]);

  return schedule;
}
