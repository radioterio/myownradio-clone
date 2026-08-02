"use server";

import { z } from "zod";
import { legacyFetch } from "@/lib/api/legacy-fetch";
import type { ActionResult } from "@/lib/api/result";
import { zStr } from "@/lib/schemas/primitives";

export async function updateProfile(fields: {
  name: string;
  info?: string;
  permalink?: string | null;
  country_id?: number | null;
}): Promise<ActionResult> {
  const result = await legacyFetch({
    method: "POST",
    path: "/api/v2/self",
    form: fields,
    dataSchema: z.unknown(),
  });
  return result.ok
    ? { ok: true, data: null, message: result.message }
    : { ok: false, message: result.message };
}

export async function changePassword(
  oldPassword: string,
  newPassword: string,
): Promise<ActionResult> {
  const result = await legacyFetch({
    method: "POST",
    path: "/api/v2/self/changePassword",
    form: { old_password: oldPassword, new_password: newPassword },
    dataSchema: z.unknown(),
  });
  return result.ok
    ? { ok: true, data: null, message: result.message }
    : { ok: false, message: result.message };
}

/** POST /api/v2/avatar (multipart) — data = new avatar URL. */
export async function uploadAvatar(formData: FormData): Promise<ActionResult<string | null>> {
  const result = await legacyFetch({
    method: "POST",
    path: "/api/v2/avatar",
    multipart: formData,
    dataSchema: zStr.nullable(),
  });
  return result.ok
    ? { ok: true, data: result.data, message: result.message }
    : { ok: false, message: result.message };
}

export async function removeAvatar(): Promise<ActionResult> {
  const result = await legacyFetch({
    method: "DELETE",
    path: "/api/v2/avatar",
    dataSchema: z.unknown(),
  });
  return result.ok
    ? { ok: true, data: null, message: result.message }
    : { ok: false, message: result.message };
}

/** POST /api/v2/self/promoCode — data = the new plan name on success. */
export async function submitPromoCode(code: string): Promise<ActionResult<string | null>> {
  const result = await legacyFetch({
    method: "POST",
    path: "/api/v2/self/promoCode",
    form: { code },
    dataSchema: zStr.nullable(),
  });
  return result.ok
    ? { ok: true, data: result.data, message: result.message }
    : { ok: false, message: result.message };
}
