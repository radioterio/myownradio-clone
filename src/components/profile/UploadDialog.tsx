"use client";

// Port of views/auth/upload.html + UploadController: pick audio files (≤512MB),
// optional target stream, serial XHR uploads with a live progress bar.

import { useEffect, useRef, useState } from "react";
import { bytesFilter, humanTime } from "@/lib/format/filters";
import { tr, trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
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
        <T k="FR_UPLOAD_WINDOW_TITLE" filter="uppercase" />
      </h1>
      {!progress.active ? (
        <div>
          <div className="info-block">
            <T k="FR_UPLOAD_MESSAGE" />
            <ul className="enumerate">
              <UploadConditions />
            </ul>
          </div>
          <div className="controls">
            <div
              className="upload-frame"
              onClick={browse}
              {...morTooltip(trs("FR_UPLOAD_BUTTON_HINT"))}
            >
              <i className="icon-cloud-upload"></i>
              <T k="FR_UPLOAD_BUTTON_TEXT" />
            </div>
            {queue.length > 0 ? (
              <div className="selected-files">
                <h2>
                  <T k="FR_UPLOAD_SELECTED_COUNT" args={[queue.length]} />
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
            <T k="FR_UPLOAD_ADD_TO_STREAM" />
            <div className="padding"></div>
            <select name="stream_id" value={target} onChange={(e) => setTarget(e.target.value)}>
              <option value="" dangerouslySetInnerHTML={{ __html: trs("FR_NONE") }} />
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
          <T k="FR_UPLOADING_FILE" args={[progress.file]} />
          {queue.length > 0 ? (
            <span>
              {" "}
              <T k="FR_UPLOADING_LEFT" args={[queue.length]} />
            </span>
          ) : null}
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
        <span className="button" onClick={cancel} {...morTooltip(trs("FR_UPLOAD_CANCEL_HINT"))}>
          <T k="FR_CANCEL" />
        </span>
        {queue.length > 0 && !progress.active ? (
          <span
            className="button"
            onClick={() => runQueue(queue)}
            {...morTooltip(trs("FR_UPLOAD_START_HINT"))}
          >
            <T k="FR_UPLOAD" />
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

// FR_UPLOAD_CONDITION is an array of HTML strings in the catalog.
function UploadConditions() {
  const conditions = tr("FR_UPLOAD_CONDITION");
  const list = Array.isArray(conditions) ? (conditions as string[]) : [];
  return (
    <>
      {list.map((condition, i) => (
        <li key={i} dangerouslySetInnerHTML={{ __html: condition }} />
      ))}
    </>
  );
}
