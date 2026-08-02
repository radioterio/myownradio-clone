import { z } from "zod";
import { zBool01, zInt, zNullableStr, zNum, zStr } from "./primitives";

// Channel list item as served by /api/v2/channels/* (verified live).
// Loose: unknown extra fields must never break a page.
export const ChannelSchema = z
  .object({
    sid: zInt,
    uid: zInt,
    name: zStr,
    permalink: zNullableStr,
    info: zStr.optional(),
    hashtags: zStr.optional(),
    access: zStr,
    status: zInt,
    cover: zNullableStr.optional(),
    cover_background: zNullableStr.optional(),
    created: zNum.optional(),
    bookmarks_count: zInt.optional(),
    listeners_count: zInt.optional(),
    is_featured: zInt.optional(),
    playbacks: zInt.optional(),
    bookmarked: zBool01.optional(),
    now_playing: zStr.optional(),
    time_left: zNum.optional(),
  })
  .passthrough();

export type Channel = z.infer<typeof ChannelSchema>;

// Standard list payload: { channels: { count, items } }. Some list endpoints add
// context fields next to `channels` (search echoes `query`, by-user adds `user`,
// by-category adds `category`) — passthrough keeps them available.
export const ChannelsPageSchema = z
  .object({
    channels: z.object({
      count: zInt.optional(),
      items: z.array(ChannelSchema),
    }),
  })
  .passthrough();

export type ChannelsPage = z.infer<typeof ChannelsPageSchema>;

// /api/v2/channels/random returns a single channel object in `data`.
export const RandomChannelSchema = ChannelSchema;

// /api/v2/channels/suggest returns a bare array of channels (verified live).
export const SuggestSchema = z.array(ChannelSchema);
