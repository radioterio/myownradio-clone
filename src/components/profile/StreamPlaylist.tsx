"use client";

// Port of views/auth/stream.html + StreamLibraryController: the playlist editor.
// Edit/Delete header buttons, Listen/Shuffle/Upload toolbar, multi-select rows
// with drag-reorder (moveTrack), the streams-track-menu context menu, and the
// blinking "now on air" row from the current-track poll.

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import {
  addTracksToStream,
  changeTracksColor,
  deleteTracks,
  moveTrack,
  removeTracksFromStream,
} from "@/lib/actions/track";
import { controlSetCurrentTrack, controlShuffle, deleteStream } from "@/lib/actions/stream";
import { withBusy } from "@/lib/busy/busy";
import { dialog } from "@/lib/dialog/dialog";
import { msToTime } from "@/lib/format/filters";
import { useContextMenu } from "@/lib/hooks/useContextMenu";
import { useInfiniteScroll } from "@/lib/hooks/useInfiniteScroll";
import { useMultiSelect } from "@/lib/hooks/useMultiSelect";
import { useSortableRows } from "@/lib/hooks/useSortableRows";
import { pls, trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
import { preview } from "@/lib/preview";
import { usePlayerOptional } from "@/lib/player/context";
import type { RmCurrentTrack, RmStreamTrack } from "@/lib/schemas/track";
import type { StreamDetail } from "@/lib/schemas/stream";
import { toast } from "@/lib/toast/toast";
import { morTooltip, morTooltipUrl } from "@/components/ui/attrs";
import { useAccount } from "@/components/shell/AccountProvider";
import { MetadataDialog } from "./MetadataDialog";
import { TrackPreviewButton } from "./TrackPreviewButton";
import { UploadDialog } from "./UploadDialog";

type Row = Record<string, unknown>;

export function StreamPlaylist({
  streamId,
  initialStream,
  groups,
}: {
  streamId: number;
  initialStream: StreamDetail;
  groups: Row[];
}) {
  const account = useAccount();
  const router = useRouter();
  const player = usePlayerOptional();
  const [stream, setStream] = useState(initialStream);
  const [tracks, setTracks] = useState<RmStreamTrack[]>([]);
  const [tracksPending, setTracksPending] = useState(true);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("");
  const [nowUniqueId, setNowUniqueId] = useState<string | null>(null);

  const tbodyRef = useRef<HTMLTableSectionElement | null>(null);
  const selection = useMultiSelect(tbodyRef, tracks);
  const menu = useContextMenu();

  const stateRef = useRef({ tracks, filter });
  stateRef.current = { tracks, filter };

  const load = useCallback(
    (clear: boolean) => {
      const { tracks: current, filter: f } = stateRef.current;
      setBusy(true);
      if (clear) setTracksPending(true);
      const offset = clear ? 0 : current.length;
      apiFetch<RmStreamTrack[]>(
        `/radio-manager/api/v0/streams/${streamId}/tracks/?offset=${offset}&filter=${encodeURIComponent(f)}`,
      )
        .then((data) => {
          setTracks((prev) => (clear ? data : [...prev, ...data]));
          setTracksPending(false);
          if (data.length > 0) setBusy(false);
        })
        .catch(() => {
          setTracksPending(false);
          setBusy(false);
        });
    },
    [streamId],
  );

  const readStream = useCallback(() => {
    apiFetch<StreamDetail>(`/api/v2/streams/getOne?stream_id=${streamId}`)
      .then((data) => setStream(data))
      .catch(() => undefined);
  }, [streamId]);

  useEffect(() => {
    load(true);
  }, [load]);

  // Current-track poll (the "now on air" blinking row).
  useEffect(() => {
    let timer: number | null = null;
    let cancelled = false;
    const tick = () => {
      apiFetch<RmCurrentTrack>(`/radio-manager/api/pub/v0/streams/${streamId}/current-track`)
        .then((data) => {
          if (!cancelled) setNowUniqueId(data.unique_id);
        })
        .catch(() => {
          if (!cancelled) setNowUniqueId(null);
        })
        .finally(() => {
          if (!cancelled) timer = window.setTimeout(tick, 5000);
        });
    };
    tick();
    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [streamId]);

  const filterTimer = useRef<number | null>(null);
  const onFilterChange = (value: string) => {
    setFilter(value);
    if (filterTimer.current !== null) window.clearTimeout(filterTimer.current);
    filterTimer.current = window.setTimeout(() => load(true), 350);
  };

  useInfiniteScroll(tbodyRef, () => load(false), busy);

  const sortable = useSortableRows(tracks, setTracks, (uniqueId, newIndex) => {
    void moveTrack(streamId, uniqueId, newIndex + 1); // API is 1-based
  });

  const target = selection.target;
  const refresh = () => {
    load(true);
    readStream();
    account.refreshSelf();
  };

  const shuffle = () => {
    void withBusy(() =>
      controlShuffle(streamId).then((r) => {
        if (!r.ok) toast.message(r.message);
        load(true);
      }),
    );
  };

  const playFrom = () => {
    const first = target[0];
    if (!first) return;
    void controlSetCurrentTrack(streamId, first.unique_id).then((r) => {
      if (!r.ok) toast.message(r.message);
    });
  };

  const addToStream = (dest: { sid: number; name: string }) => {
    const tids = target.map((t) => t.tid).join(",");
    void addTracksToStream(dest.sid, tids).then((r) => {
      if (!r.ok) {
        toast.message(r.message);
        return;
      }
      toast.message(trs("FR_TRACKS_ADDED_TO_STATION", { count: target.length, name: dest.name }));
      if (dest.sid === streamId) load(true);
      refresh();
    });
  };

  const moveToStream = (dest: { sid: number; name: string }) => {
    dialog.question(
      pls("FR_MOVE_TRACKS_CONFIRM", target.length, { tracks: target, stream: dest }),
      () => {
        const tids = target.map((t) => t.tid).join(",");
        const uids = target.map((t) => t.unique_id).join(",");
        void addTracksToStream(dest.sid, tids).then((added) => {
          if (!added.ok) {
            toast.message(added.message);
            return;
          }
          void removeTracksFromStream(streamId, uids).then((removed) => {
            if (!removed.ok) {
              toast.message(removed.message);
              return;
            }
            toast.message(trs("FR_TRACKS_MOVED_TO_STATION", { count: target.length, name: dest.name }));
            const gone = new Set(target.map((t) => t.unique_id));
            setTracks((prev) => prev.filter((t) => !gone.has(t.unique_id)));
            selection.clear();
            refresh();
          });
        });
      },
    );
  };

  const changeGroup = (group: Row) => {
    const tids = target.map((t) => t.tid).join(",");
    const colorId = Number(group.color_id);
    void changeTracksColor(tids, colorId).then((r) => {
      if (!r.ok) {
        toast.message(r.message);
        return;
      }
      const changed = new Set(target.map((t) => t.unique_id));
      setTracks((prev) => prev.map((t) => (changed.has(t.unique_id) ? { ...t, color: colorId } : t)));
    });
  };

  const downloadSelected = () => {
    const [track] = target;
    if (track) window.open(`/radio-manager/api/v0/tracks/${track.tid}/download`, "_blank");
  };

  const removeFromStream = () => {
    preview.stop();
    dialog.question(
      pls("FR_DELETE_FROM_STREAM_CONFIRM", target.length, { tracks: target, stream }, 2),
      () => {
        const uids = target.map((t) => t.unique_id).join(",");
        void removeTracksFromStream(streamId, uids).then((r) => {
          if (!r.ok) {
            toast.message(r.message);
            return;
          }
          toast.message(trs("FR_TRACKS_REMOVED_FROM_STATION", { count: target.length, name: stream.name }));
          const gone = new Set(target.map((t) => t.unique_id));
          setTracks((prev) => prev.filter((t) => !gone.has(t.unique_id)));
          selection.clear();
          refresh();
        });
      },
    );
  };

  const deleteCompletely = () => {
    preview.stop();
    dialog.question(pls("FR_DELETE_FROM_ACCOUNT_CONFIRM", target.length, { tracks: target }), () => {
      const tids = target.map((t) => t.tid).join(",");
      void deleteTracks(tids).then((r) => {
        if (!r.ok) {
          toast.message(r.message);
          return;
        }
        toast.message(trs("FR_TRACKS_REMOVED_FROM_LIBRARY", { count: target.length }));
        const gone = new Set(target.map((t) => t.tid));
        setTracks((prev) => prev.filter((t) => !gone.has(t.tid)));
        selection.clear();
        refresh();
      });
    });
  };

  const edit = () => {
    if (target.length === 0) return;
    void dialog.open(
      (close) => <MetadataDialog tracks={target} groups={groups} onClose={close} onSaved={() => load(true)} />,
      { closeByDocument: false },
    );
  };

  const openUpload = () => {
    void dialog.open(
      (close) => (
        <UploadDialog targetStreamId={streamId} onClose={close} onFinish={() => load(true)} />
      ),
      { closeByDocument: false },
    );
  };

  const remove = () => {
    dialog.question(trs("FR_CONFIRM_STREAM_DELETE", [stream.name]), () => {
      void deleteStream(streamId).then((r) => {
        if (!r.ok) {
          toast.message(r.message);
          return;
        }
        toast.tr("FR_STREAM_DELETED_SUCCESSFULLY", stream);
        account.refreshSelf();
        router.push("/profile/streams/");
      });
    });
  };

  return (
    <>
      <div className="stats">
        <Link
          className="button"
          href={`/profile/edit-stream/${stream.sid}`}
          {...morTooltip(trs("FR_EDIT_CHANNEL_INFO"))}
        >
          <i className="icon-mode-edit"></i>
          <T k="FR_EDIT" />
        </Link>
        <a className="button red" onClick={remove} {...morTooltip("Delete radio channel")}>
          <i className="icon-delete"></i>
          <T k="FR_DELETE" />
        </a>
      </div>
      <h1>
        <i className="icon-music"></i> {stream.name.toUpperCase()}
      </h1>
      {stream.url ? (
        <div className="link">
          <span>
            URL{" "}
            <a className="small" href={stream.url}>
              https:{stream.url}
            </a>
          </span>
        </div>
      ) : null}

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
            {stream.status ? (
              <div
                className="button"
                onClick={() => player?.playChannel(stream)}
                {...morTooltip(trs("FR_LISTEN_TO_THIS"))}
              >
                <i className="icon-play-arrow"></i>
                <T k="FR_LISTEN" />
              </div>
            ) : null}
            <div className="button" onClick={shuffle} {...morTooltip(trs("FR_SHUFFLE_TRACKS"))}>
              <i className="icon-shuffle"></i>
              <T k="FR_SHUFFLE" />
            </div>
            <div className="button" onClick={openUpload} {...morTooltip(trs("FR_UPLOAD_NEW_TRACKS"))}>
              <i className="icon-cloud-upload"></i>
              <T k="FR_UPLOAD" />
            </div>
          </div>
          <div className="spacer"></div>
        </div>

        <table className="tracks">
          <tbody>
            <tr style={{ backgroundColor: "#ffffff" }}>
              <td>#</td>
              <td></td>
              <td>
                <T k="FR_SORT_TITLE" />
              </td>
              <td>
                <T k="FR_SORT_ARTIST" />
              </td>
              <td>
                <T k="FR_SORT_GENRE" />
              </td>
              <td>
                <T k="FR_SORT_TIME" />
              </td>
            </tr>
          </tbody>
        </table>
        <div style={{ height: 4 }}></div>
        {tracksPending ? (
          <div className="loading-placeholder">
            <T k="FR_LOADING" />
          </div>
        ) : null}

        <ul
          className={`context-menu select-persistent fixed${menu.state.open ? " open" : ""}`}
          id="track-menu"
          style={{ marginLeft: menu.state.marginLeft, marginTop: menu.state.marginTop }}
        >
          {target.length === 1 ? (
            <li className="menu-item" onClick={playFrom}>
              <i className="icon-play-arrow"></i> Play from here
            </li>
          ) : null}
          <li className="menu-item" onClick={edit}>
            <i className="icon-mode-edit"></i> Edit info
          </li>
          <li className="menu-item divider"></li>
          <li>
            <i className="icon-add"></i> <T k="FR_ADD_TO_STREAM" />
            <span className="expand"></span>
            <ul className="context-menu left-side drop-down">
              {account.streams.map((s) => (
                <li key={s.sid} onClick={() => addToStream(s)}>
                  <span className="grey right">{s.tracks_count}</span>
                  <i className="icon-wifi-tethering"></i> {s.name}
                </li>
              ))}
            </ul>
          </li>
          <li>
            <i className="icon-add"></i> Move to stream<span className="expand"></span>
            <ul className="context-menu left-side drop-down">
              {account.streams.map((s) => (
                <li key={s.sid} onClick={() => moveToStream(s)}>
                  <span className="grey right">{s.tracks_count}</span>
                  <i className="icon-wifi-tethering"></i> {s.name}
                </li>
              ))}
            </ul>
          </li>
          <li>
            <i className="icon-create"></i> Change color<span className="expand"></span>
            <ul className="context-menu drop-down left-side">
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
          <li className="menu-item" onClick={downloadSelected}>
            <i className="icon-cloud-download"></i> Download track
          </li>
          <li className="menu-item divider"></li>
          <li className="menu-item" onClick={removeFromStream}>
            <i className="icon-cross"></i> <T k="FR_REMOVE_FROM_STREAM" />
          </li>
          <li className="menu-item" onClick={deleteCompletely}>
            <i className="icon-delete"></i> <T k="FR_DELETE_TRACKS" />
          </li>
        </ul>

        {!tracksPending && tracks.length === 0 ? (
          <div className="empty-playlist">
            <div className="inner">
              <h1>
                <T k="FR_EMPTY" filter="uppercase" />
              </h1>
              <T k="FR_EMPTY_HINT" />
            </div>
          </div>
        ) : null}
        <table className="tracks" onSelect={(e) => e.preventDefault()} {...{ unselectable: "on" }}>
          <tbody ref={tbodyRef} onContextMenu={(e) => menu.openAt(e)}>
            {tracks.map((track, index) => {
              const isNow = track.unique_id === nowUniqueId;
              return (
                <tr
                  key={track.unique_id}
                  className={
                    [
                      "item",
                      isNow ? "now" : "",
                      track.is_new ? "new" : "",
                      selection.isSelected(index) ? "selected" : "",
                      selection.isCurrent(index) ? "current" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")
                  }
                  onMouseDown={(e) => selection.onRowMouseDown(index, e)}
                  {...sortable.rowProps(index)}
                >
                  <td className={`col${track.color} only-first-element`}>
                    {isNow ? (
                      <i className="icon-volume-up blink-opacity" {...morTooltip("Now on air")}></i>
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </td>
                  <td>
                    <TrackPreviewButton tid={track.tid} />
                  </td>
                  <td {...morTooltipUrl(`/content/trackinfo/${track.tid}`)}>{track.title}</td>
                  <td>{track.artist}</td>
                  <td>{track.genre}</td>
                  <td>{msToTime(track.duration)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
