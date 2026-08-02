"use client";

// XHR upload with progress (fetch has no upload progress events). Posts one file
// to the upload proxy; resolves with the parsed tracks or rejects with the API
// message — mirrors the legacy $library.upload.

import { RmTracksPageSchema, type RmTrack } from "@/lib/schemas/track";

export function uploadTrackFile(
  form: FormData,
  onProgress: (percent: number) => void,
): { promise: Promise<RmTrack[]>; abort: () => void } {
  const xhr = new XMLHttpRequest();
  const promise = new Promise<RmTrack[]>((resolve, reject) => {
    xhr.open("POST", "/api/v2/track/upload");
    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable) onProgress(Math.trunc((evt.loaded / evt.total) * 100));
    };
    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText) as { code: number; message: string; data: unknown };
        if (body.code !== 1) {
          reject(new Error(body.message));
          return;
        }
        // data = { tracks: [...] } from the PHP upload handler.
        const parsed = RmTracksPageSchema.safeParse(
          (body.data as { tracks?: unknown })?.tracks ?? [],
        );
        resolve(parsed.success ? parsed.data : []);
      } catch {
        reject(new Error("Invalid response"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(form);
  });
  return { promise, abort: () => xhr.abort() };
}
