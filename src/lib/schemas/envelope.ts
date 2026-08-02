import { z } from "zod";

// Every legacy JSON endpoint responds with this envelope — including errors,
// which arrive as HTTP 200 with code 0 (see API.md "Response Format").
export const EnvelopeSchema = z.object({
  code: z.number(),
  message: z.string(),
  data: z.unknown(),
});

export type Envelope = z.infer<typeof EnvelopeSchema>;
