"use server";

import { addBookmark, removeBookmark } from "@/lib/api/endpoints/misc";
import type { ActionResult } from "@/lib/api/result";

export async function toggleBookmark(
  streamId: number,
  bookmarked: boolean,
): Promise<ActionResult> {
  const result = bookmarked ? await removeBookmark(streamId) : await addBookmark(streamId);
  return result.ok
    ? { ok: true, data: null, message: result.message }
    : { ok: false, message: result.message };
}
