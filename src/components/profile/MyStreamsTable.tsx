"use client";

// Port of views/auth/streams.html + MyStreamsController: the owned-stations
// table with the status toggle (start / stop-with-confirm) and delete-with-
// confirm. Data comes from the account context (self.streams).

import Link from "next/link";
import { deleteStream, controlPlay, controlStop } from "@/lib/actions/stream";
import { dialog } from "@/lib/dialog/dialog";
import { msToTime } from "@/lib/format/filters";
import { htmlEscape } from "@/lib/text";
import { toast } from "@/lib/toast/toast";
import { morTooltip } from "@/components/ui/attrs";
import { useAccount } from "@/components/shell/AccountProvider";

export function MyStreamsTable() {
  const account = useAccount();

  const changeState = (stream: { sid: number; name: string; status?: number }) => {
    if (!stream.status) {
      void controlPlay(stream.sid).then((r) => {
        if (!r.ok) toast.message(r.message);
        account.refreshSelf();
      });
    } else {
      dialog.question(
        `Are you sure want to STOP radio your radio station<br><b>${htmlEscape(stream.name)}</b>?`,
        () => {
          void controlStop(stream.sid).then((r) => {
            if (!r.ok) toast.message(r.message);
            account.refreshSelf();
          });
        },
      );
    }
  };

  const remove = (stream: { sid: number; name: string }) => {
    dialog.question(
      `Are you sure want to delete your radio station<br><b>${htmlEscape(stream.name)}</b>?`,
      () => {
        void deleteStream(stream.sid).then((r) => {
          if (!r.ok) {
            toast.message(r.message);
            return;
          }
          toast.message(`Radio station <b>${htmlEscape(stream.name)}</b> successfully deleted`);
          account.refreshSelf();
        });
      },
    );
  };

  return (
    <>
      <div className="stats">
        Tracks: <b>{account.user?.tracks_count}</b> | Stations:{" "}
        <b>{account.user?.streams_count}</b>
      </div>
      <h1 className="form-title">
        <i className="icon-wifi-tethering"></i>{" "}
        MY RADIO STATIONS
      </h1>
      <div className="my-streams-wrapper">
        <div className="streams-actions">
          <Link href="/profile/new-stream">
            <i className="icon-magic"></i>{" "}
            Create new radio station
          </Link>
        </div>
        <div className="table">
          <ul className="row caption">
            <li className="cell"></li>
            <li className="cell">
              Station name
            </li>
            <li className="cell">
              Actions
            </li>
            <li className="cell">
              Listening now
            </li>
            <li className="cell">
              Tracks
            </li>
            <li className="cell">
              Duration
            </li>
          </ul>
          {account.streams.map((stream) => (
            <ul className="row" key={stream.sid} {...{ unselectable: "on" }}>
              <li className="cell">
                <a
                  onClick={() => changeState(stream)}
                  {...morTooltip("Start or stop streaming")}
                >
                  {!stream.status ? (
                    <span>
                      <i className="icon-portable-wifi-off"></i>
                    </span>
                  ) : (
                    <span>
                      <i className="icon-wifi-tethering"></i>
                    </span>
                  )}
                </a>
              </li>
              <li className="cell">
                <Link href={`/profile/streams/${stream.sid}`}>{stream.name}</Link>
              </li>
              <li className="cell">
                <Link
                  href={`/profile/edit-stream/${stream.sid}`}
                  {...morTooltip("Edit station information")}
                >
                  <i className="icon-mode-edit"></i>
                </Link>
                <Link
                  href={`/profile/streams/${stream.sid}`}
                  {...morTooltip("Edit station tracklist")}
                >
                  <i className="icon-toc"></i>
                </Link>
                <a onClick={() => remove(stream)} {...morTooltip("Delete this stream")}>
                  <i className="icon-trash"></i>
                </a>
              </li>
              <li className="cell">{stream.listeners_count}</li>
              <li className="cell">{stream.tracks_count}</li>
              <li className="cell">{msToTime(stream.tracks_duration ?? 0)}</li>
            </ul>
          ))}
        </div>
      </div>
    </>
  );
}
