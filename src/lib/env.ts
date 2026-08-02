import "server-only";
import { z } from "zod";

export const env = z
  .object({
    LEGACY_BASE_URL: z.string().url().default("https://radioter.io"),
  })
  .parse({
    LEGACY_BASE_URL: process.env.LEGACY_BASE_URL,
  });
