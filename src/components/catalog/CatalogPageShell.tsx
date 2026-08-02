"use client";

// Shared state machine for all nine catalog routes (the ChannelList*
// controllers): SSR-provided first page, offset-based loads of 50, `busy` gate,
// `end` when a page comes back empty, `empty` from the initial payload. The
// legacy category-pagination bug (offset sent as category_name) is FIXED here by
// construction — the load URL always carries the route params.

import { useCallback, useState } from "react";
import { apiFetch } from "@/lib/api/client";
import { htmlEscape } from "@/lib/text";
import type { Channel, ChannelsPage } from "@/lib/schemas/channel";
import { CatalogTabs } from "./CatalogTabs";
import { ChannelGrid } from "./ChannelGrid";

// Serializable title description (functions can't cross the server→client
// boundary). The client builds the localized HTML from kind + live count.
export type CatalogTitle =
  | { kind: "static"; html: string }
  | { kind: "search"; query: string }
  | { kind: "tag"; query: string }
  | { kind: "user"; name: string }
  | { kind: "category"; name: string }
  | { kind: "bookmarks" }
  | { kind: "you" };

function renderTitle(title: CatalogTitle, count: number): string {
  const b = (s: unknown) => `<b>${htmlEscape(s)}</b>`;
  const n = `<b>${count}</b>`;
  const plural = count === 1;
  switch (title.kind) {
    case "static":
      return title.html;
    case "search":
      return plural
        ? `<b>1</b> radio station found for request ${b(title.query)}`
        : `${n} radio stations found for request ${b(title.query)}`;
    case "tag":
      return plural
        ? `<b>1</b> radio station found for tag ${b(title.query)}`
        : `${n} radio stations found for tag ${b(title.query)}`;
    case "user":
      return plural
        ? `${b(title.name)} has <b>1</b> radio station`
        : `${b(title.name)} has ${n} radio stations`;
    case "category":
      return plural
        ? `<b>1</b> radio station in category ${b(title.name)}`
        : `${n} radio stations in category ${b(title.name)}`;
    case "bookmarks":
      return plural
        ? `You have <b>1</b> bookmarked radio station`
        : `You have ${n} bookmarked radio stations`;
    case "you":
      return plural ? `You have <b>1</b> radio station` : `You have ${n} radio stations`;
  }
}

export function CatalogPageShell({
  initial,
  loadUrl,
  title,
  emptyHtml,
  variant = "standard",
}: {
  initial: ChannelsPage;
  /** Mirror-proxy URL incl. route params; the shell appends offset. */
  loadUrl: string;
  title: CatalogTitle;
  emptyHtml: string;
  variant?: "standard" | "bookmarks";
}) {
  const [items, setItems] = useState<Channel[]>(initial.channels.items);
  const [busy, setBusy] = useState(false);
  const [end, setEnd] = useState(false);
  const empty = initial.channels.items.length === 0;

  const load = useCallback(() => {
    setBusy(true);
    const sep = loadUrl.includes("?") ? "&" : "?";
    apiFetch<ChannelsPage>(`${loadUrl}${sep}offset=${items.length}`)
      .then((data) => {
        if (data.channels.items.length > 0) {
          setItems((prev) => [...prev, ...data.channels.items]);
          setBusy(false);
        } else {
          setEnd(true); // legacy leaves busy=true at the end — scroll stops either way
        }
      })
      .catch(() => setBusy(false));
  }, [loadUrl, items.length]);

  const onPatch = useCallback((sid: number, patch: Partial<Channel>) => {
    setItems((prev) => prev.map((c) => (c.sid === sid ? { ...c, ...patch } : c)));
  }, []);

  return (
    <div className="fixed-width">
      <div id="page-contents">
        <CatalogTabs />
        <div
          className="page-sub-title"
          dangerouslySetInnerHTML={{ __html: renderTitle(title, items.length) }}
        />
        <ChannelGrid
          items={items}
          variant={variant}
          busy={busy}
          end={end}
          empty={empty}
          onLoad={load}
          onPatch={onPatch}
        />
        {empty ? (
          <div className="no-streams" dangerouslySetInnerHTML={{ __html: emptyHtml }} />
        ) : null}
      </div>
    </div>
  );
}
