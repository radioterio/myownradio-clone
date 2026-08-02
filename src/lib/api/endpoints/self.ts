import "server-only";
import { z } from "zod";
import { SelfSchema } from "@/lib/schemas/user";
import { UserSchema } from "@/lib/schemas/user";
import { legacyFetch } from "../legacy-fetch";

export const getSelf = () =>
  legacyFetch({ path: "/api/v2/self", dataSchema: SelfSchema });

export const postLogin = (login: string, password: string) =>
  legacyFetch({
    method: "POST",
    path: "/api/v2/user/login",
    form: { login, password },
    dataSchema: UserSchema,
  });

export const deleteSelf = () =>
  legacyFetch({
    method: "DELETE",
    path: "/api/v2/self",
    dataSchema: z.unknown(),
  });

export const postSignUpBegin = (email: string) =>
  legacyFetch({
    method: "POST",
    path: "/api/v2/user/signUpBegin",
    form: { email },
    dataSchema: z.unknown(),
  });

export const postSignUpComplete = (fields: {
  code: string;
  login: string;
  password: string;
  name?: string;
  info?: string;
  permalink?: string;
  country_id?: string;
}) =>
  legacyFetch({
    method: "POST",
    path: "/api/v2/user/signUpComplete",
    form: fields,
    dataSchema: z.unknown(),
  });

export const postPasswordResetBegin = (login: string) =>
  legacyFetch({
    method: "POST",
    path: "/api/v2/user/passwordResetBegin",
    form: { login },
    dataSchema: z.unknown(),
  });

export const postPasswordResetComplete = (code: string, password: string) =>
  legacyFetch({
    method: "POST",
    path: "/api/v2/user/passwordResetComplete",
    form: { code, password },
    dataSchema: z.unknown(),
  });
