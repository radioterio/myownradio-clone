import "server-only";
import { z } from "zod";
import { CollectionSchema } from "@/lib/schemas/collection";
import { ScheduleSchema } from "@/lib/schemas/schedule";
import { legacyFetch } from "../legacy-fetch";

// Reference data — legacy fetches once per SPA boot; 5-min staleness invisible.
export const getCollection = () =>
  legacyFetch({
    path: "/api/v2/getCollection",
    dataSchema: CollectionSchema,
    cache: { revalidate: 300 },
  });

export const getSchedule = (streamId: string) =>
  legacyFetch({
    path: "/api/v2/streams/getSchedule",
    query: { stream_id: streamId },
    dataSchema: ScheduleSchema,
  });

export const addBookmark = (streamId: number) =>
  legacyFetch({
    method: "PUT",
    path: "/api/v2/bookmark",
    query: { stream_id: streamId }, // query string even for PUT/DELETE (legacy)
    dataSchema: z.unknown(),
  });

export const removeBookmark = (streamId: number) =>
  legacyFetch({
    method: "DELETE",
    path: "/api/v2/bookmark",
    query: { stream_id: streamId },
    dataSchema: z.unknown(),
  });
