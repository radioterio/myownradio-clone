"use client";

// The track library (views/auth/tracks.html + TracksLibraryController):
// filter (350ms debounce), sortable columns, infinite scroll (200/page from
// radio-manager), multi-select rows, right-click context menu with submenus,
// hover trackinfo tooltips, preview buttons.

import { useCallback, useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api/client";
import { addTracksToStream, changeTracksColor, deleteTracks } from "@/lib/actions/track";
import { withBusy } from "@/lib/busy/busy";
import { dialog } from "@/lib/dialog/dialog";
import { msToTime } from "@/lib/format/filters";
import { useContextMenu } from "@/lib/hooks/useContextMenu";
import { useInfiniteScroll } from "@/lib/hooks/useInfiniteScroll";
import { useMultiSelect } from "@/lib/hooks/useMultiSelect";
import { pls, trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
import { preview } from "@/lib/preview";
import type { RmTrack } from "@/lib/schemas/track";
import { toast } from "@/lib/toast/toast";
import { morTooltip, morTooltipUrl } from "@/components/ui/attrs";
import { useAccount } from "@/components/shell/AccountProvider";
import { TrackPreviewButton } from "./TrackPreviewButton";

type ColorGroup = Record<string, unknown>;

const SORT_TOOLTIPS = [
  "FR_SORT_BY_DATE",
  "FR_SORT_BY_TITLE",
  "FR_SORT_BY_ARTIST",
  "FR_SORT_BY_GENRE",
  "FR_SORT_BY_TIME",
] as const;

export function TracksTable({
  unused,
  groups,
  onUpload,
  onEdit,
}: {
  unused: boolean;
  groups: ColorGroup[];
  onUpload?: (reload: () => void) => void;
  onEdit?: (tracks: RmTrack[], reload: () => void) => void;
}) {
  const account = useAccount();
  const [tracks, setTracks] = useState<RmTrack[]>([]);
  const [tracksPending, setTracksPending] = useState(true);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("");
  const [sortRow, setSortRow] = useState(0);
  const [sortOrder, setSortOrder] = useState(0);

  const tbodyRef = useRef<HTMLTableSectionElement | null>(null);
  const selection = useMultiSelect(tbodyRef, tracks);
  const menu = useContextMenu();

  const stateRef = useRef({ tracks, filter, sortRow, sortOrder });
  stateRef.current = { tracks, filter, sortRow, sortOrder };

  const load = useCallback(
    (clear: boolean, useBusyOverlay = false) => {
      const { tracks: current, filter: f, sortRow: row, sortOrder: order } = stateRef.current;
      setBusy(true);
      if (clear) {
        setTracksPending(true);
        setTracks([]);
      }
      const offset = clear ? 0 : current.length;
      const url =
        `/radio-manager/api/v0/tracks/?offset=${offset}` +
        `&filter=${encodeURIComponent(f)}&unused=${unused}&row=${row}&order=${order}`;

      const work = () =>
        apiFetch<RmTrack[]>(url)
          .then((data) => {
            setTracks((prev) => (clear ? data : [...prev, ...data]));
            setTracksPending(false);
            if (data.length > 0) setBusy(false);
          })
          .catch(() => {
            setTracksPending(false);
            setBusy(false);
          });

      void (useBusyOverlay ? withBusy(work) : work());
    },
    [unused],
  );

  useEffect(() => {
    load(true);
  }, [load]);

  // Filter: 350ms debounce (legacy ng-change-delay).
  const filterTimer = useRef<number | null>(null);
  const onFilterChange = (value: string) => {
    setFilter(value);
    if (filterTimer.current !== null) window.clearTimeout(filterTimer.current);
    filterTimer.current = window.setTimeout(() => load(true), 350);
  };

  const changeSorting = (row: number) => {
    if (row === sortRow) {
      setSortOrder((o) => 1 - o);
    } else {
      setSortOrder(0);
      setSortRow(row);
    }
    // load fires after state settles
    window.setTimeout(() => load(true, true), 0);
  };

  useInfiniteScroll(tbodyRef, () => load(false), busy);

  const reload = () => {
    load(true);
    account.refreshSelf();
  };

  // --- context menu commands (TracksLibraryController) ---
  const target = selection.target;

  const addToStream = (stream: { sid: number; name: string; tracks_count?: number }) => {
    const tids = target.map((t) => t.tid).join(",");
    void addTracksToStream(stream.sid, tids).then((result) => {
      if (!result.ok) {
        toast.message(result.message);
        return;
      }
      toast.message(trs("FR_TRACKS_ADDED_TO_STATION", { count: target.length, name: stream.name }));
      if (unused) {
        const removed = new Set(target.map((t) => t.tid));
        setTracks((prev) => prev.filter((t) => !removed.has(t.tid)));
        selection.clear();
      }
      account.refreshSelf();
    });
  };

  const changeGroup = (group: ColorGroup) => {
    const tids = target.map((t) => t.tid).join(",");
    const colorId = Number(group.color_id);
    void changeTracksColor(tids, colorId).then((result) => {
      if (!result.ok) {
        toast.message(result.message);
        return;
      }
      toast.message(trs("FR_TRACKS_UPDATED", { count: target.length }));
      const changed = new Set(target.map((t) => t.tid));
      setTracks((prev) => prev.map((t) => (changed.has(t.tid) ? { ...t, color: colorId } : t)));
    });
  };

  const downloadSelected = () => {
    const [track] = target;
    if (!track) return;
    window.open(`/radio-manager/api/v0/tracks/${track.tid}/download`, "_blank");
  };

  const deleteSelected = () => {
    preview.stop();
    const count = target.length;
    dialog.question(pls("FR_DELETE_FROM_ACCOUNT_CONFIRM", count, { tracks: target }), () => {
      const tids = target.map((t) => t.tid).join(",");
      void deleteTracks(tids).then((result) => {
        if (!result.ok) {
          toast.message(result.message);
          return;
        }
        toast.message(trs("FR_TRACKS_REMOVED_FROM_LIBRARY", { count }));
        const removed = new Set(target.map((t) => t.tid));
        setTracks((prev) => prev.filter((t) => !removed.has(t.tid)));
        selection.clear();
        account.refreshSelf();
      });
    });
  };

  const sortHeader = (row: number, label: React.ReactNode) => (
    <td>
      {sortRow === row ? (
        <span>
          {sortOrder === 0 ? <i className="icon-chevron-down"></i> : <i className="icon-chevron-up"></i>}
        </span>
      ) : null}{" "}
      <span onClick={() => changeSorting(row)} {...morTooltip(trs(SORT_TOOLTIPS[row] ?? ""))}>
        {label}
      </span>
    </td>
  );

  return (
    <>
      <div className="stats">
        <T k="FR_TRACKS" /> <b>{account.user?.tracks_count}</b> | <T k="FR_STATIONS" />{" "}
        <b>{account.user?.streams_count}</b>
      </div>
      <h1 className="form-title">
        <i className="icon-music"></i>
        <T k="FR_PROFILE_MY_TRACKS" filter="uppercase" />
      </h1>
      <div className="tracks-wrap">
        <div className="dws-wrap">
          <div className="filter">
            <input
              type="text"
              id="filter"
              name="filter"
              value={filter}
              onChange={(e) => onFilterChange(e.target.value)}
              autoComplete="off"
              placeholder={trs("FR_TYPE_ARTIST_OR_TITLE")}
            />
          </div>
          <div className="controls select-persistent">
            <div
              className="button"
              onClick={() => onUpload?.(reload)}
              {...morTooltip(trs("FR_UPLOAD_NEW_TRACKS"))}
            >
              <i className="icon-cloud-upload"></i>
              <T k="FR_UPLOAD" />
            </div>
          </div>
          <div className="spacer"></div>
        </div>

        <ul
          className={`context-menu select-persistent fixed${menu.state.open ? " open" : ""}`}
          id="track-menu"
          style={{ marginLeft: menu.state.marginLeft, marginTop: menu.state.marginTop }}
        >
          <li>
            <i className="icon-add"></i> <T k="FR_ADD_TO_STREAM" />
            <span className="expand"></span>
            <ul className="context-menu drop-down right-side">
              {account.streams.map((stream) => (
                <li
                  key={stream.sid}
                  className="hiddenOverflow relative"
                  onClick={() => addToStream(stream)}
                >
                  <span className="grey right">{stream.tracks_count}</span>
                  <i className="icon-wifi-tethering"></i>
                  <span className="ellipsis">{stream.name}</span>
                </li>
              ))}
            </ul>
          </li>
          <li>
            <i className="icon-create"></i> <T k="FR_CHANGE_COLOR" />
            <span className="expand"></span>
            <ul className="context-menu drop-down right-side">
              {groups.map((group) => (
                <li key={String(group.color_id)} onClick={() => changeGroup(group)}>
                  <i
                    style={{ color: String(group.color_code ?? "") || undefined }}
                    className="icon-circle"
                  ></i>{" "}
                  {String(group.color_name ?? "")}
                </li>
              ))}
            </ul>
          </li>
          <li className="menu-item divider"></li>
          <li className="menu-item" onClick={() => onEdit?.(target, reload)}>
            <i className="icon-mode-edit"></i>
            <T k="FR_EDIT_TRACK_INFO" />
          </li>
          <li className="menu-item divider"></li>
          <li onClick={downloadSelected}>
            <i className="icon-cloud-download"></i> Download track
          </li>
          <li className="menu-item divider"></li>
          <li onClick={deleteSelected}>
            <i className="icon-delete"></i>
            <T k="FR_DELETE_TRACKS" />
          </li>
        </ul>

        <table className="tracks">
          <tbody>
            <tr style={{ backgroundColor: "#ffffff" }}>
              {sortHeader(0, "#")}
              <td></td>
              {sortHeader(1, <T k="FR_SORT_TITLE" />)}
              {sortHeader(2, <T k="FR_SORT_ARTIST" />)}
              {sortHeader(3, <T k="FR_SORT_GENRE" />)}
              {sortHeader(4, <T k="FR_SORT_TIME" />)}
            </tr>
          </tbody>
        </table>
        <div style={{ height: 4 }}></div>
        {tracksPending ? (
          <div className="loading-placeholder">
            <T k="FR_LOADING" />
          </div>
        ) : null}
        {!tracksPending && tracks.length === 0 ? (
          <div className="empty-playlist">
            <div className="inner">
              <h1>
                <T k="FR_EMPTY" filter="uppercase" />
              </h1>
            </div>
          </div>
        ) : null}
        <table className="tracks" onSelect={(e) => e.preventDefault()} {...{ unselectable: "on" }}>
          <tbody
            ref={tbodyRef}
            onContextMenu={(e) => menu.openAt(e)}
          >
            {tracks.map((track, index) => (
              <tr
                key={track.tid}
                className={
                  [
                    selection.isSelected(index) ? "selected" : "",
                    selection.isCurrent(index) ? "current" : "",
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                onMouseDown={(e) => selection.onRowMouseDown(index, e)}
              >
                <td className={`col${track.color}`}>{index + 1}</td>
                <td>
                  <TrackPreviewButton tid={track.tid} />
                </td>
                <td {...morTooltipUrl(`/content/trackinfo/${track.tid}`)}>{track.title}</td>
                <td>{track.artist}</td>
                <td>{track.genre}</td>
                <td>{msToTime(track.duration)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
