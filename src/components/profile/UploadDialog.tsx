"use client";

// Port of views/auth/upload.html + UploadController: pick audio files (≤512MB),
// optional target stream, serial XHR uploads with a live progress bar.

import { useEffect, useRef, useState } from "react";
import { bytesFilter, humanTime } from "@/lib/format/filters";
import { toast } from "@/lib/toast/toast";
import { uploadTrackFile } from "@/lib/upload";
import { morTooltip } from "@/components/ui/attrs";
import { useAccount } from "@/components/shell/AccountProvider";
import { MorProgress } from "@/components/ui/MorProgress";

const MAX_BYTES = 512 * 1024 * 1024;
const ACCEPT = "audio/*,.mod,.xm,.s3m,.stm,.it";

type PlanData = { time_max?: number } | null;

export function UploadDialog({
  targetStreamId,
  onClose,
  onFinish,
  onUploaded,
}: {
  targetStreamId: number | null;
  onClose: () => void;
  onFinish?: () => void;
  onUploaded?: (tracks: unknown[]) => void;
}) {
  const account = useAccount();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [queue, setQueue] = useState<File[]>([]);
  const [target, setTarget] = useState<string>(targetStreamId ? String(targetStreamId) : "");
  const [progress, setProgress] = useState<{ active: boolean; file: string; percent: number }>({
    active: false,
    file: "",
    percent: 0,
  });
  const abortRef = useRef<(() => void) | null>(null);

  useEffect(() => () => abortRef.current?.(), []);

  const planData = (account.user?.plan_data ?? null) as PlanData;
  const timeLeft = (planData?.time_max ?? 0) - (account.user?.tracks_duration ?? 0);

  const browse = () => inputRef.current?.click();

  const onFiles = (files: FileList | null) => {
    if (!files) return;
    const accepted = Array.from(files).filter((f) => f.size <= MAX_BYTES);
    setQueue((prev) => [...prev, ...accepted]);
  };

  const cancel = () => {
    onFinish?.();
    onClose();
  };

  const runQueue = (remaining: File[]) => {
    if (remaining.length === 0) {
      setProgress({ active: false, file: "", percent: 0 });
      account.refreshSelf();
      cancel();
      return;
    }
    const [file, ...rest] = remaining;
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    if (target) form.append("stream_id", target);

    setProgress({ active: true, file: file.name, percent: 0 });
    setQueue(rest);

    const { promise, abort } = uploadTrackFile(form, (percent) =>
      setProgress((p) => ({ ...p, percent })),
    );
    abortRef.current = abort;
    promise
      .then((tracks) => {
        onUploaded?.(tracks);
        account.refreshSelf();
        runQueue(rest);
      })
      .catch((error: Error) => {
        toast.message(error.message);
        runQueue(rest);
      });
  };

  return (
    <div className="uploader">
      <h1>
        UPLOAD AUDIO FILES
      </h1>
      {!progress.active ? (
        <div>
          <div className="info-block">
            Before upload make sure that your audio file(s):
            <ul className="enumerate">
              <UploadConditions />
            </ul>
          </div>
          <div className="controls">
            <div
              className="upload-frame"
              onClick={browse}
              {...morTooltip("Click here to select audio files from your computer")}
            >
              <i className="icon-cloud-upload"></i>{" "}
              Select files from PC...
            </div>
            {queue.length > 0 ? (
              <div className="selected-files">
                <h2>
                  Selected <b>{queue.length}</b> files:
                </h2>
                <div className="scroll-y">
                  <ul className="list table">
                    {queue.map((file, index) => (
                      <li className="row" key={`${file.name}-${index}`}>
                        <div className="cell">{file.name}</div>
                        <div className="cell">{bytesFilter(file.size)}</div>
                        <div className="cell">
                          <i
                            className="icon-delete"
                            onClick={() => setQueue((q) => q.filter((_, i) => i !== index))}
                          ></i>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
          </div>
          <div className="stream-selector">
            Automatically add uploaded tracks to this stream:
            <div className="padding"></div>
            <select name="stream_id" value={target} onChange={(e) => setTarget(e.target.value)}>
              <option value="" dangerouslySetInnerHTML={{ __html: "None" }} />
              {account.streams.map((stream) => (
                <option key={stream.sid} value={String(stream.sid)}>
                  {stream.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        <div className="progress">
          Uploading <b>{progress.file}</b>...
          {queue.length > 0 ? <span> (left: {queue.length})</span> : null}
          <div className="progress-bar">
            <div className="progress-cursor" style={{ width: `${progress.percent}%` }}></div>
          </div>
        </div>
      )}

      <div className="part">
        <div className="right">{humanTime(timeLeft)}</div>
        Time available on your account:
      </div>
      <MorProgress value={timeLeft} max={planData?.time_max ?? 0} />

      <div className="buttons">
        <span className="button" onClick={cancel} {...morTooltip("Cancel upload")}>
          Cancel
        </span>
        {queue.length > 0 && !progress.active ? (
          <span
            className="button"
            onClick={() => runQueue(queue)}
            {...morTooltip("Start upload")}
          >
            Upload
          </span>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        name="file"
        style={{ display: "none" }}
        onChange={(e) => onFiles(e.target.files)}
      />
    </div>
  );
}

// The upload requirements list (HTML — contains <b> emphasis).
const UPLOAD_CONDITIONS = [
  "Has not violate any copyright laws.",
  "Has not exceed <b>100 MB</b>.",
  "Has good quality with high bitrate (<b>256 kbit/s or greater</b>)",
  "Is in one of this formats: <b>mp3</b>, <b>flac</b>, <b>ogg</b>, <b>m4a</b>, <b>ape</b>, <b>aac</b>, <b>mod</b>, <b>xm</b>, <b>s3m</b>, <b>stm</b>, <b>it</b>.",
  "Is not shorter than <b>15 seconds</b> and not longer than <b>240 minutes</b>.",
];

function UploadConditions() {
  return (
    <>
      {UPLOAD_CONDITIONS.map((condition, i) => (
        <li key={i} dangerouslySetInnerHTML={{ __html: condition }} />
      ))}
    </>
  );
}
