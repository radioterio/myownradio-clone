"use client";

// Port of views/auth/metadata.html + TrackInfoController. Checkbox-gated fields
// apply to every selected track via POST /api/v2/track/edit. The legacy
// controller was broken (a ReferenceError building the initial model); the
// clone fixes that minimally — only checked fields are persisted.

import { useState } from "react";
import { editTrack } from "@/lib/actions/track";
import { T } from "@/lib/i18n/T";
import { toast } from "@/lib/toast/toast";
import type { RmTrack } from "@/lib/schemas/track";

type Row = Record<string, unknown>;

type Fields = {
  title: string;
  artist: string;
  album: string;
  track_number: string;
  genre: string;
  date: string;
  buy: string;
  can_be_shared: string;
};
type Flags = Record<keyof Fields, boolean>;

// If all selected tracks agree on a field, seed it; otherwise blank.
function common<T>(tracks: RmTrack[], key: keyof RmTrack): string {
  const first = tracks[0]?.[key];
  const same = tracks.every((t) => t[key] === first);
  return same && first !== undefined && first !== null ? String(first) : "";
}

export function MetadataDialog({
  tracks,
  onClose,
  onSaved,
}: {
  tracks: RmTrack[];
  groups: Row[];
  onClose: () => void;
  onSaved?: () => void;
}) {
  const [fields, setFields] = useState<Fields>({
    title: common(tracks, "title"),
    artist: common(tracks, "artist"),
    album: common(tracks, "album"),
    track_number: common(tracks, "track_number"),
    genre: common(tracks, "genre"),
    date: common(tracks, "date"),
    buy: common(tracks, "buy" as keyof RmTrack),
    can_be_shared: tracks.every((t) => t.can_be_shared) ? "1" : "0",
  });
  const [flags, setFlags] = useState<Flags>({
    title: false,
    artist: false,
    album: false,
    track_number: false,
    genre: false,
    date: false,
    buy: false,
    can_be_shared: false,
  });

  const setField = (key: keyof Fields, value: string) =>
    setFields((f) => ({ ...f, [key]: value }));
  const toggleFlag = (key: keyof Flags) => setFlags((f) => ({ ...f, [key]: !f[key] }));

  const save = () => {
    const patch: Record<string, string | number | boolean> = {};
    if (flags.title) patch.title = fields.title;
    if (flags.artist) patch.artist = fields.artist;
    if (flags.album) patch.album = fields.album;
    if (flags.track_number) patch.track_number = fields.track_number;
    if (flags.genre) patch.genre = fields.genre;
    if (flags.date) patch.date = fields.date;
    if (flags.buy) patch.buy = fields.buy;
    if (flags.can_be_shared) patch.can_be_shared = fields.can_be_shared === "1";

    void Promise.all(
      tracks.map((t) => editTrack({ track_id: t.tid, ...patch })),
    ).then((results) => {
      const failure = results.find((r) => !r.ok);
      if (failure && !failure.ok) toast.message(failure.message);
      onSaved?.();
      onClose();
    });
  };

  const textRow = (labelKey: string, key: keyof Fields) => (
    <tr>
      <td>
        <T k={labelKey} />
      </td>
      <td>
        <input type="checkbox" checked={flags[key]} onChange={() => toggleFlag(key)} />
      </td>
      <td>
        <input
          type="text"
          disabled={!flags[key]}
          value={fields[key]}
          onChange={(e) => setField(key, e.target.value)}
        />
      </td>
    </tr>
  );

  return (
    <div className="metadata-editor">
      <h1 className="form-title">
        <i className="icon-mode-edit"></i>
        <T k="FR_METADATA_TITLE" filter="uppercase" />
      </h1>
      <div className="subinfo">
        <span>
          <T k="FR_FOR" />{" "}
        </span>
        {tracks.length > 1 ? (
          <span className="bold">
            {tracks.length} <T k="FR_FOR_TRACKS" />
          </span>
        ) : (
          <span className="bold">{tracks[0]?.filename}</span>
        )}
      </div>
      <table className="editor">
        <tbody>
          {textRow("FR_METADATA_TRACK_TITLE", "title")}
          {textRow("FR_METADATA_TRACK_ARTIST", "artist")}
          {textRow("FR_METADATA_TRACK_ALBUM", "album")}
          {textRow("FR_METADATA_TR_NUMBER", "track_number")}
          {textRow("FR_METADATA_TRACK_GENRE", "genre")}
          {textRow("FR_METADATA_TRACK_DATE", "date")}
          {textRow("FR_METADATA_TRACK_BUY", "buy")}
          <tr>
            <td>
              <T k="FR_METADATA_TRACK_ACCESS" />
            </td>
            <td>
              <input
                type="checkbox"
                checked={flags.can_be_shared}
                onChange={() => toggleFlag("can_be_shared")}
              />
            </td>
            <td>
              <select
                disabled={!flags.can_be_shared}
                value={fields.can_be_shared}
                onChange={(e) => setField("can_be_shared", e.target.value)}
              >
                <option value="0">Private</option>
                <option value="1">Public</option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
      <div className="controls">
        <div className="button" onClick={save}>
          <T k="FR_SAVE" />
        </div>
        <div className="button" onClick={onClose}>
          <T k="FR_CLOSE" />
        </div>
      </div>
    </div>
  );
}
