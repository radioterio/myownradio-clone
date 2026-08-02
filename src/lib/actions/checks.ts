"use server";

// Form-validation endpoints (/api/check/*, /api/exists/*). All respond with
// code:1 and a boolean in data — `available` for the check/* endpoints
// (true = free to use), `exists` for exists/login (true = login found). The
// caller gets that boolean back.

import { z } from "zod";
import { legacyFetch } from "@/lib/api/legacy-fetch";

const PATHS = {
  email: "/api/check/email",
  login: "/api/check/login",
  userPermalink: "/api/check/userPermalink",
  streamPermalink: "/api/check/streamPermalink",
  loginExists: "/api/exists/login",
} as const;

const ResultSchema = z
  .object({ available: z.boolean().optional(), exists: z.boolean().optional() })
  .passthrough();

export async function checkField(
  kind: keyof typeof PATHS,
  value: string,
  context?: string,
): Promise<boolean> {
  const result = await legacyFetch({
    method: "POST",
    path: PATHS[kind],
    form: context !== undefined ? { field: value, context } : { field: value },
    dataSchema: ResultSchema,
  });
  if (!result.ok) return kind === "loginExists" ? false : false;
  return kind === "loginExists" ? result.data.exists === true : result.data.available === true;
}
