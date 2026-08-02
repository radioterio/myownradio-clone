"use client";

// Shared state machine for all nine catalog routes (the ChannelList*
// controllers): SSR-provided first page, offset-based loads of 50, `busy` gate,
// `end` when a page comes back empty, `empty` from the initial payload. The
// legacy category-pagination bug (offset sent as category_name) is FIXED here by
// construction — the load URL always carries the route params.

import { useCallback, useState, type ReactNode } from "react";
import { apiFetch } from "@/lib/api/client";
import { pl, tr } from "@/lib/i18n";
import type { Channel, ChannelsPage } from "@/lib/schemas/channel";
import { CatalogTabs } from "./CatalogTabs";
import { ChannelGrid } from "./ChannelGrid";

export type CatalogTitleSpec =
  | { kind: "translate"; key: string }
  | { kind: "pluralize"; key: string; argsFrom?: "page" | "category" };

export function CatalogPageShell({
  initial,
  loadUrl,
  titleSpec,
  emptyKey,
  variant = "standard",
}: {
  initial: ChannelsPage;
  /** Mirror-proxy URL incl. route params; the shell appends offset. */
  loadUrl: string;
  titleSpec: CatalogTitleSpec;
  emptyKey: string;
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

  const title: ReactNode = (() => {
    if (titleSpec.kind === "translate") {
      const value = tr(titleSpec.key);
      return (
        <span
          className="translate"
          dangerouslySetInnerHTML={{ __html: typeof value === "string" ? value : "" }}
        />
      );
    }
    const args =
      titleSpec.argsFrom === "category"
        ? (initial as Record<string, unknown>)["category"]
        : pageArgs(initial);
    // Legacy quirk: FR_CHANNELS_BY_CATEGORY_TITLE is a plain string, which makes
    // $localize.pluralize throw — the category page title renders EMPTY on the
    // live site. try/catch reproduces that instead of crashing the component.
    let value: unknown = "";
    try {
      value = pl(titleSpec.key, items.length, args);
    } catch {
      value = "";
    }
    return (
      <span
        className="pluralize"
        dangerouslySetInnerHTML={{ __html: typeof value === "string" ? value : "" }}
      />
    );
  })();

  return (
    <div className="fixed-width">
      <div id="page-contents">
        <CatalogTabs />
        <div className="page-sub-title">{title}</div>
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
          <div
            className="no-streams"
            dangerouslySetInnerHTML={{
              __html: typeof tr(emptyKey) === "string" ? (tr(emptyKey) as string) : "",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

// Extra context fields the list endpoints put beside `channels` (query/tag/
// user/name/category) — passed as pluralize args like the legacy `args="data"`.
function pageArgs(page: ChannelsPage): Record<string, unknown> {
  const { channels: _channels, ...rest } = page as Record<string, unknown>;
  return rest;
}
