"use server";

import { applySessionCookies, clearSessionCookie } from "@/lib/api/cookies";
import { postLogin, deleteSelf, postSignUpBegin, postSignUpComplete, postPasswordResetBegin, postPasswordResetComplete } from "@/lib/api/endpoints/self";
import type { ActionResult } from "@/lib/api/result";
import type { User } from "@/lib/schemas/user";

export async function login(loginName: string, password: string): Promise<ActionResult<User | null>> {
  const result = await postLogin(loginName, password);
  if (!result.ok) return { ok: false, message: result.message };
  await applySessionCookies(result.setCookies);
  return { ok: true, data: result.data, message: result.message };
}

export async function logout(): Promise<ActionResult> {
  await deleteSelf(); // clear the upstream session regardless of outcome
  await clearSessionCookie();
  return { ok: true, data: null, message: "OK" };
}

export async function signUpBegin(email: string): Promise<ActionResult> {
  const result = await postSignUpBegin(email);
  return result.ok
    ? { ok: true, data: null, message: result.message }
    : { ok: false, message: result.message };
}

export async function signUpComplete(fields: {
  code: string;
  login: string;
  password: string;
  name?: string;
  info?: string;
  permalink?: string;
  country_id?: string;
}): Promise<ActionResult> {
  const result = await postSignUpComplete(fields);
  return result.ok
    ? { ok: true, data: null, message: result.message }
    : { ok: false, message: result.message };
}

export async function passwordResetBegin(loginName: string): Promise<ActionResult> {
  const result = await postPasswordResetBegin(loginName);
  return result.ok
    ? { ok: true, data: null, message: result.message }
    : { ok: false, message: result.message };
}

export async function passwordResetComplete(code: string, password: string): Promise<ActionResult> {
  const result = await postPasswordResetComplete(code, password);
  return result.ok
    ? { ok: true, data: null, message: result.message }
    : { ok: false, message: result.message };
}
