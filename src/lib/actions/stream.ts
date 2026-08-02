"use server";

import { z } from "zod";
import { legacyFetch } from "@/lib/api/legacy-fetch";
import type { ActionResult } from "@/lib/api/result";
import { StreamDetailSchema } from "@/lib/schemas/stream";

const simple = (result: { ok: boolean; message: string }): ActionResult =>
  result.ok
    ? { ok: true, data: null, message: result.message }
    : { ok: false, message: result.message };

export async function deleteStream(streamId: number): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/stream/delete",
      form: { stream_id: streamId },
      dataSchema: z.unknown(),
    }),
  );
}

export async function controlPlay(streamId: number): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/control/play",
      form: { stream_id: streamId },
      dataSchema: z.unknown(),
    }),
  );
}

export async function controlStop(streamId: number): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/control/stop",
      form: { stream_id: streamId },
      dataSchema: z.unknown(),
    }),
  );
}

export async function controlShuffle(streamId: number): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/control/shuffle",
      form: { stream_id: streamId },
      dataSchema: z.unknown(),
    }),
  );
}

/** POST /api/v2/control/setCurrentTrack — play-from-here (unique_id). */
export async function controlSetCurrentTrack(
  streamId: number,
  uniqueId: string,
): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/control/setCurrentTrack",
      form: { stream_id: streamId, unique_id: uniqueId },
      dataSchema: z.unknown(),
    }),
  );
}

/** POST /api/v2/stream/create (multipart) — data = created stream. */
export async function createStream(formData: FormData): Promise<ActionResult> {
  const result = await legacyFetch({
    method: "POST",
    path: "/api/v2/stream/create",
    multipart: formData,
    dataSchema: StreamDetailSchema,
  });
  return result.ok
    ? { ok: true, data: null, message: result.message }
    : { ok: false, message: result.message };
}

export async function modifyStream(fields: {
  stream_id: number;
  name: string;
  info?: string;
  tags?: string;
  permalink?: string;
  category?: number | null;
  access?: string;
}): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/stream/modify",
      form: fields,
      dataSchema: z.unknown(),
    }),
  );
}

export async function changeCover(formData: FormData): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/stream/changeCover",
      multipart: formData,
      dataSchema: z.unknown(),
    }),
  );
}

export async function removeCover(streamId: number): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/stream/removeCover",
      form: { stream_id: streamId },
      dataSchema: z.unknown(),
    }),
  );
}
