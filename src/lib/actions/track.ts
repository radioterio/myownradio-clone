"use server";

import { z } from "zod";
import { legacyFetch } from "@/lib/api/legacy-fetch";
import type { ActionResult } from "@/lib/api/result";

const simple = (result: { ok: boolean; message: string }): ActionResult =>
  result.ok
    ? { ok: true, data: null, message: result.message }
    : { ok: false, message: result.message };

/** POST /api/v2/track/delete — track_id is a comma-separated tid list. */
export async function deleteTracks(trackIds: string): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/track/delete",
      form: { track_id: trackIds },
      dataSchema: z.unknown(),
    }),
  );
}

/** POST /api/v2/stream/addTracks — tracks is a comma-separated tid list. */
export async function addTracksToStream(
  streamId: number,
  trackIds: string,
  upNext = false,
): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/stream/addTracks",
      form: { stream_id: streamId, tracks: trackIds, up_next: upNext },
      dataSchema: z.unknown(),
    }),
  );
}

/** POST /api/v2/stream/removeTracks — unique_ids is a comma-separated list. */
export async function removeTracksFromStream(
  streamId: number,
  uniqueIds: string,
): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/stream/removeTracks",
      form: { stream_id: streamId, unique_ids: uniqueIds },
      dataSchema: z.unknown(),
    }),
  );
}

/** POST /api/v2/track/changeColor — track_id csv + color group id. */
export async function changeTracksColor(
  trackIds: string,
  colorId: number,
): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/track/changeColor",
      form: { track_id: trackIds, color_id: colorId },
      dataSchema: z.unknown(),
    }),
  );
}

/** POST /api/v2/stream/moveTrack — reorder a playlist entry (1-based index). */
export async function moveTrack(
  streamId: number,
  uniqueId: string,
  newIndex: number,
): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/stream/moveTrack",
      form: { stream_id: streamId, unique_id: uniqueId, new_index: newIndex },
      dataSchema: z.unknown(),
    }),
  );
}

/** POST /api/v2/track/edit — metadata fields for one track. */
export async function editTrack(fields: {
  track_id: number;
  artist?: string;
  title?: string;
  album?: string;
  track_number?: string;
  genre?: string;
  date?: string;
  color_id?: number;
  cue?: string;
  buy?: string;
  can_be_shared?: boolean;
}): Promise<ActionResult> {
  return simple(
    await legacyFetch({
      method: "POST",
      path: "/api/v2/track/edit",
      form: fields,
      dataSchema: z.unknown(),
    }),
  );
}
