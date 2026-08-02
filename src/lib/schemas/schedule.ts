import { z } from "zod";
import { zInt, zNum, zStr, zNullableStr } from "./primitives";

// Track inside a schedule payload (verified live on streams/getSchedule).
export const ScheduleTrackSchema = z
  .object({
    tid: zInt,
    filename: zStr.optional(),
    artist: zStr,
    title: zStr,
    album: zStr.optional(),
    genre: zStr.optional(),
    date: zNum.optional().catch(undefined),
    buy: zNullableStr.optional(),
    duration: zNum,
    color: zNum.optional(),
    likes: zNum.optional(),
    dislikes: zNum.optional(),
    t_order: zNum.optional(),
    unique_id: zStr,
    time_offset: zNum,
    caption: zStr.optional(),
  })
  .passthrough();

export type ScheduleTrack = z.infer<typeof ScheduleTrackSchema>;

// GET /api/v2/streams/getSchedule → { time, position, range, current, tracks }
// `current` indexes into `tracks`; `position` is ms since playlist start.
export const ScheduleSchema = z
  .object({
    time: zNum,
    position: zNum,
    range: zNum.optional(),
    current: zInt,
    tracks: z.array(ScheduleTrackSchema),
  })
  .passthrough();

export type Schedule = z.infer<typeof ScheduleSchema>;

// GET /api/v2/schedule/onSelectedChannels?stream_ids=csv →
// object keyed by sid → current track + live counters (verified live).
export const NowPlayingOnChannelsSchema = z.record(
  zStr,
  ScheduleTrackSchema.extend({
    listeners_count: zInt.optional(),
    bookmarks_count: zInt.optional(),
  }).passthrough(),
);

export type NowPlayingOnChannels = z.infer<typeof NowPlayingOnChannelsSchema>;

// GET /api/v2/stats/listeners → bare integer.
export const ListenersCountSchema = zInt;
