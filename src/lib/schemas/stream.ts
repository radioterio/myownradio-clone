import { z } from "zod";
import { ChannelSchema } from "./channel";
import { zInt, zNullableStr, zNum, zStr } from "./primitives";

export const StreamOwnerSchema = z
  .object({
    uid: zInt,
    name: zStr.nullable(),
    login: zStr.optional(),
    permalink: zNullableStr.optional(),
    avatar: zNullableStr.optional(),
    avatar_url: zStr.optional(),
    key: zStr.optional(),
  })
  .passthrough();

// Stream detail as served by /api/v2/streams/getOne and channels/one (verified
// live): channel fields + category/tracks meta + owner object.
export const StreamDetailSchema = ChannelSchema.extend({
  category: zNum.nullable().optional(),
  tracks_count: zInt.optional(),
  tracks_duration: zNum.optional(),
  cover_url: zStr.optional(),
  key: zStr.optional(),
  hashtags_array: z.array(zStr).nullable().optional(),
  url: zStr.optional(),
  owner: StreamOwnerSchema.optional(),
}).passthrough();

export type StreamDetail = z.infer<typeof StreamDetailSchema>;

// /api/v2/channels/one returns { channel, owner } at the top level (verified
// live — the legacy template reads data.owner, not channel.owner).
export const ChannelOneSchema = z
  .object({ channel: StreamDetailSchema, owner: StreamOwnerSchema.optional() })
  .passthrough();

export const SimilarChannelsSchema = z
  .object({ channels: z.object({ items: z.array(StreamDetailSchema) }).passthrough() })
  .passthrough();
