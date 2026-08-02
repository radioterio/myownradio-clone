import "server-only";
import { cache } from "react";
import {
  ChannelsPageSchema,
  SuggestSchema,
} from "@/lib/schemas/channel";
import { ChannelOneSchema, SimilarChannelsSchema, StreamDetailSchema } from "@/lib/schemas/stream";
import { legacyFetch } from "../legacy-fetch";

type Page = { offset?: number; limit?: number };

const list = (path: string) => (page: Page = {}) =>
  legacyFetch({
    path,
    query: { offset: page.offset, limit: page.limit },
    dataSchema: ChannelsPageSchema,
  });

export const getPopularChannels = list("/api/v2/channels/popular");
export const getNewChannels = list("/api/v2/channels/new");
export const getRecentChannels = list("/api/v2/channels/recent");
export const getMyChannels = list("/api/v2/channels/my");
export const getBookmarkedChannels = list("/api/v2/channels/bookmarks");

export const getCategoryChannels = (categoryName: string, page: Page = {}) =>
  legacyFetch({
    path: "/api/v2/channels/category",
    query: { category_name: categoryName, offset: page.offset, limit: page.limit },
    dataSchema: ChannelsPageSchema,
  });

export const getTagChannels = (tag: string, page: Page = {}) =>
  legacyFetch({
    path: "/api/v2/channels/tag",
    query: { tag, offset: page.offset, limit: page.limit },
    dataSchema: ChannelsPageSchema,
  });

export const getSearchChannels = (query: string, page: Page = {}) =>
  legacyFetch({
    path: "/api/v2/channels/search",
    query: { query, offset: page.offset, limit: page.limit },
    dataSchema: ChannelsPageSchema,
  });

export const getUserChannels = (key: string, page: Page = {}) =>
  legacyFetch({
    path: "/api/v2/channels/user",
    query: { key, offset: page.offset, limit: page.limit },
    dataSchema: ChannelsPageSchema,
  });

// Deduped per request — used by both generateMetadata and the page.
export const getChannelOne = cache((streamId: string) =>
  legacyFetch({
    path: "/api/v2/channels/one",
    query: { stream_id: streamId },
    dataSchema: ChannelOneSchema,
  }),
);

// streams/getOne returns the stream bare (no {channel} wrapper) and works for
// stopped/private OWNED streams, unlike channels/one (which 404s for those).
export const getStreamOne = cache((streamId: string) =>
  legacyFetch({
    path: "/api/v2/streams/getOne",
    query: { stream_id: streamId },
    dataSchema: StreamDetailSchema,
  }),
);

export const getSimilarChannels = (streamId: string) =>
  legacyFetch({
    path: "/api/v2/channels/similar",
    query: { stream_id: streamId },
    dataSchema: SimilarChannelsSchema,
  });

export const getSuggestChannels = (query: string) =>
  legacyFetch({
    path: "/api/v2/channels/suggest",
    query: { query },
    dataSchema: SuggestSchema,
  });
