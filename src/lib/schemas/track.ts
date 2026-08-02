import { z } from "zod";
import { zBool01, zInt, zNullableStr, zNum, zStr } from "./primitives";

// Tracks served by the Rust radio-manager backend (verified live 2026-08):
// GET /radio-manager/api/v0/tracks/?offset&filter&unused&row&order   (library, 200/page)
// GET /radio-manager/api/v0/streams/{id}/tracks/?color_id&offset&filter
// GET /radio-manager/api/pub/v0/streams/{sid}/current-track
// NOTE: unlike the PHP side, booleans are real booleans and `date` is a string.

export const RmTrackSchema = z
  .object({
    tid: zInt,
    filename: zStr,
    artist: zStr,
    title: zStr,
    album: zStr,
    track_number: zStr,
    genre: zStr,
    date: zStr,
    buy: zNullableStr.optional(),
    cue: zNullableStr.optional(),
    duration: zNum,
    color: zNum,
    can_be_shared: zBool01,
    is_new: zBool01,
  })
  .passthrough();

export type RmTrack = z.infer<typeof RmTrackSchema>;

export const RmTracksPageSchema = z.array(RmTrackSchema);

// Playlist entry = track + position within the stream playlist.
export const RmStreamTrackSchema = RmTrackSchema.extend({
  t_order: zNum,
  time_offset: zNum,
  unique_id: zStr,
}).passthrough();

export type RmStreamTrack = z.infer<typeof RmStreamTrackSchema>;

export const RmStreamTracksPageSchema = z.array(RmStreamTrackSchema);

export const RmCurrentTrackSchema = RmStreamTrackSchema.extend({
  position: zNum,
}).passthrough();

export type RmCurrentTrack = z.infer<typeof RmCurrentTrackSchema>;

/** Server page size of the radio-manager track endpoints. */
export const TRACKS_PER_REQUEST = 200;
