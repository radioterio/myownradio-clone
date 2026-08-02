import { z } from "zod";

// GET /api/v2/getCollection dumps raw DB rows for five reference tables.
// Keep rows loose and only type what the UI actually reads.
const looseRow = z.record(z.string(), z.unknown());

export const CollectionSchema = z
  .object({
    countries: z.array(looseRow),
    categories: z.array(looseRow),
    groups: z.array(looseRow),
    genres: z.array(looseRow),
    access: z.array(looseRow),
  })
  .passthrough();

export type Collection = z.infer<typeof CollectionSchema>;
