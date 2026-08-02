"use client";

// Port of views/auth/streams.html + MyStreamsController: the owned-stations
// table with the status toggle (start / stop-with-confirm) and delete-with-
// confirm. Data comes from the account context (self.streams).

import Link from "next/link";
import { deleteStream, controlPlay, controlStop } from "@/lib/actions/stream";
import { dialog } from "@/lib/dialog/dialog";
import { msToTime } from "@/lib/format/filters";
import { trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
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
      dialog.question(trs("FR_CONFIRM_STREAM_STOP", [stream.name]), () => {
        void controlStop(stream.sid).then((r) => {
          if (!r.ok) toast.message(r.message);
          account.refreshSelf();
        });
      });
    }
  };

  const remove = (stream: { sid: number; name: string }) => {
    dialog.question(trs("FR_CONFIRM_STREAM_DELETE", [stream.name]), () => {
      void deleteStream(stream.sid).then((r) => {
        if (!r.ok) {
          toast.message(r.message);
          return;
        }
        toast.tr("FR_STREAM_DELETED_SUCCESSFULLY", stream);
        account.refreshSelf();
      });
    });
  };

  return (
    <>
      <div className="stats">
        <T k="FR_TRACKS" /> <b>{account.user?.tracks_count}</b> | <T k="FR_STATIONS" />{" "}
        <b>{account.user?.streams_count}</b>
      </div>
      <h1 className="form-title">
        <i className="icon-wifi-tethering"></i>
        <T k="FR_PROFILE_MY_CHANNELS" filter="uppercase" />
      </h1>
      <div className="my-streams-wrapper">
        <div className="streams-actions">
          <Link href="/profile/new-stream">
            <i className="icon-magic"></i>
            <T k="FR_CREATE_STATION" />
          </Link>
        </div>
        <div className="table">
          <ul className="row caption">
            <li className="cell"></li>
            <li className="cell">
              <T k="FR_STATIONS_NAME" />
            </li>
            <li className="cell">
              <T k="FR_STATIONS_ACTION" />
            </li>
            <li className="cell">
              <T k="FR_STATIONS_LISTENERS" />
            </li>
            <li className="cell">
              <T k="FR_STATIONS_TRACKS" />
            </li>
            <li className="cell">
              <T k="FR_STATIONS_DURATION" />
            </li>
          </ul>
          {account.streams.map((stream) => (
            <ul className="row" key={stream.sid} {...{ unselectable: "on" }}>
              <li className="cell">
                <a
                  onClick={() => changeState(stream)}
                  {...morTooltip(trs("FR_STATIONS_START_STOP"))}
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
                  {...morTooltip(trs("FR_EDIT_CHANNEL_INFO"))}
                >
                  <i className="icon-mode-edit"></i>
                </Link>
                <Link
                  href={`/profile/streams/${stream.sid}`}
                  {...morTooltip(trs("FR_EDIT_CHANNEL_TRACKLIST"))}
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
