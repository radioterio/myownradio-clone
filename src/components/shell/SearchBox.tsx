"use client";

// Port of the legacy header search (SearchFormController in catalog.js +
// navigableList in search.js + markup from blocks/header.html):
// - suggestions fire on every keystroke >= 1 char, NO debounce, last-response-wins
// - dropdown shows while input has text and the widget is "focused"
//   (focused = last document click landed inside the widget)
// - ArrowUp/Down at DOCUMENT level move the selection; Enter clicks the selected
//   row; the first row ("Search for X") is pre-selected
// - the form has no action: Enter with no dropdown and the magnifier do nothing

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api/client";
import { channelArtwork, channelLink, escapeFilter } from "@/lib/format/filters";
import { trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
import type { Channel } from "@/lib/schemas/channel";
import { morTooltip } from "@/components/ui/attrs";

export function SearchBox() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [filter, setFilter] = useState("");
  const [focused, setFocused] = useState(false);
  const [streams, setStreams] = useState<Channel[]>([]);
  const [selected, setSelected] = useState(0);

  // Suggestions: fire per keystroke, keep the legacy race (no cancellation).
  useEffect(() => {
    if (filter.length > 0) {
      apiFetch<Channel[]>(`/api/v2/channels/suggest?query=${encodeURIComponent(filter)}`)
        .then(setStreams)
        .catch(() => undefined);
    } else {
      setStreams([]);
    }
  }, [filter]);

  // focused = last document click landed inside the widget.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const container = containerRef.current;
      setFocused(!!container && container.contains(event.target as Node));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const open = filter.length > 0 && focused;

  const goSearch = () => {
    router.push(`/search/${encodeURIComponent(filter)}`);
    setFilter("");
  };
  const goStream = (stream: Channel) => {
    router.push(channelLink(stream));
    setFilter("");
  };

  // Pre-select the head row whenever the dropdown (re)opens.
  useEffect(() => {
    if (open) setSelected(0);
  }, [open]);

  // Document-level keyboard navigation (legacy navigableList).
  useEffect(() => {
    if (!open) return;
    const itemCount = 1 + streams.length;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown") {
        setSelected((s) => Math.min(s < 0 ? 0 : s + 1, itemCount - 1));
        event.stopPropagation();
        event.preventDefault();
      } else if (event.key === "ArrowUp") {
        setSelected((s) => Math.max(s - 1, 0));
        event.stopPropagation();
        event.preventDefault();
      } else if (event.key === "Enter") {
        if (selected === 0) goSearch();
        else {
          const stream = streams[selected - 1];
          if (stream) goStream(stream);
        }
        event.stopPropagation();
        event.preventDefault();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, streams, selected, filter]);

  return (
    <div id="search" ref={containerRef} onKeyUp={() => setFocused(true)}>
      <form className={focused ? "focused" : ""} name="search" noValidate onSubmit={(e) => e.preventDefault()}>
        <input
          className="transparent"
          type="text"
          placeholder={trs("FR_SEARCH_PLACEHOLDER")}
          name="filter"
          autoComplete="off"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <input {...morTooltip(trs("FR_SEARCH"))} type="submit" value="" />
      </form>
      {open && (
        <div className="search-hint">
          <ul className="items">
            <li
              className={`head${selected === 0 ? " selected" : ""}`}
              onClick={goSearch}
              onMouseOver={() => setSelected(0)}
            >
              <a href={`/search/${escapeFilter(filter)}`} onClick={(e) => e.preventDefault()}>
                <T k="FR_SEARCH_FOR" args={{ filter }} />
              </a>
            </li>
            {streams.map((stream, i) => (
              <li
                key={stream.sid}
                className={selected === i + 1 ? "selected" : undefined}
                onClick={() => goStream(stream)}
                onMouseOver={() => setSelected(i + 1)}
              >
                <a href={channelLink(stream)} onClick={(e) => e.preventDefault()}>
                  <div className="cover dark">
                    {stream.cover ? (
                      <img src={`${channelArtwork(stream.cover)}?size=24`} alt="" />
                    ) : null}
                  </div>
                  {stream.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
