"use client";

// Client wrapper for the two track-library routes, wiring the upload and
// metadata dialogs into the table.

import { dialog } from "@/lib/dialog/dialog";
import type { RmTrack } from "@/lib/schemas/track";
import { MetadataDialog } from "./MetadataDialog";
import { TracksTable } from "./TracksTable";
import { UploadDialog } from "./UploadDialog";

type Row = Record<string, unknown>;

export function TracksPage({ unused, groups }: { unused: boolean; groups: Row[] }) {
  const onUpload = (reload: () => void) => {
    void dialog
      .open((close) => <UploadDialog targetStreamId={null} onClose={close} onFinish={reload} />, {
        closeByDocument: false,
      })
      .then(() => undefined);
  };

  const onEdit = (tracks: RmTrack[], reload: () => void) => {
    if (tracks.length === 0) return;
    void dialog
      .open((close) => <MetadataDialog tracks={tracks} groups={groups} onClose={close} onSaved={reload} />, {
        closeByDocument: false,
      })
      .then(() => undefined);
  };

  return <TracksTable unused={unused} groups={groups} onUpload={onUpload} onEdit={onEdit} />;
}
