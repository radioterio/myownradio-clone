import { z } from "zod";
import { StreamDetailSchema } from "./stream";
import { zInt, zNullableStr, zNum, zStr } from "./primitives";

// User object built by REST\Users::getUserByID from mor_users_view.
// NOTE: there is no `email` field (see API.md).
export const UserSchema = z
  .object({
    uid: zInt,
    name: zNullableStr,
    login: zStr.optional(), // present only where the endpoint requests it (login/self)
    permalink: zNullableStr.optional(),
    avatar: zNullableStr.optional(),
    avatar_url: zStr.optional(),
    streams_count: zInt.optional(),
    tracks_count: zInt.optional(),
    info: zNullableStr.optional(),
    plan_id: zNum.nullable().optional(),
    country_id: zNum.nullable().optional(),
    tracks_duration: zNum.optional(),
    plan_expires: zNum.nullable().optional(),
    plan_data: z.unknown().optional(),
    key: zStr.optional(),
  })
  .passthrough();

export type User = z.infer<typeof UserSchema>;

// GET /api/v2/self → { user, streams, client_id }
export const SelfSchema = z
  .object({
    user: UserSchema,
    streams: z.array(StreamDetailSchema),
    client_id: zStr,
  })
  .passthrough();

export type Self = z.infer<typeof SelfSchema>;
