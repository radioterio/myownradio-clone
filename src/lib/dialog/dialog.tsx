"use client";

// Replica of the legacy ngDialog usage ($dialog factory in site.js): the theme
// CSS (vendored ngDialog.css + ngDialog-theme-default.css) targets the exact
// nesting `.ngdialog.ngdialog-theme-default > .ngdialog-overlay + .ngdialog-content`
// plus `body.ngdialog-open` and the `.ngdialog-closing` exit animation.

import { useEffect, useState, type ReactNode } from "react";
import { T } from "@/lib/i18n/T";

type DialogEntry = {
  id: number;
  content: ReactNode;
  closeByDocument: boolean;
  resolve: (confirmed: boolean) => void;
};

let nextId = 1;
let listeners: Array<(entries: DialogEntry[]) => void> = [];
let entries: DialogEntry[] = [];

function emit() {
  for (const listener of listeners) listener(entries);
}

function close(id: number, confirmed: boolean) {
  const entry = entries.find((e) => e.id === id);
  entries = entries.filter((e) => e.id !== id);
  emit();
  entry?.resolve(confirmed);
}

function open(content: (id: number) => ReactNode, closeByDocument = true): Promise<boolean> {
  return new Promise((resolve) => {
    const id = nextId++;
    entries = [
      ...entries,
      { id, content: content(id), closeByDocument, resolve },
    ];
    emit();
  });
}

export const dialog = {
  /** Yes/No confirm — resolves the callback only on Yes (legacy openConfirm). */
  question(questionHtml: string, callback: () => void) {
    void open((id) => (
      <div className="dialog-wrap">
        <i className="big-icon icon-question"></i>
        <div className="dialog-body" dangerouslySetInnerHTML={{ __html: questionHtml }} />
        <div className="buttons">
          <span className="button" onClick={() => close(id, true)}>
            <T k="FR_YES" />
          </span>
          <span className="button" onClick={() => close(id, false)}>
            <T k="FR_NO" />
          </span>
        </div>
      </div>
    )).then((confirmed) => {
      if (confirmed) callback();
    });
  },
  info(infoHtml: string) {
    void open((id) => (
      <div className="dialog-wrap">
        <div className="dialog-body" dangerouslySetInnerHTML={{ __html: infoHtml }} />
        <div className="buttons">
          <span className="button" onClick={() => close(id, false)}>
            <T k="FR_OK" />
          </span>
        </div>
      </div>
    ));
  },
  /** Component dialog (upload/metadata in M2). */
  open(render: (closeDialog: () => void) => ReactNode, opts?: { closeByDocument?: boolean }) {
    return open((id) => render(() => close(id, false)), opts?.closeByDocument ?? true);
  },
};

export function DialogHost() {
  const [current, setCurrent] = useState<DialogEntry[]>([]);

  useEffect(() => {
    const listener = (next: DialogEntry[]) => setCurrent([...next]);
    listeners.push(listener);
    listener(entries);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("ngdialog-open", current.length > 0);
    return () => document.body.classList.remove("ngdialog-open");
  }, [current.length]);

  return (
    <>
      {current.map((entry) => (
        <div key={entry.id} className="ngdialog ngdialog-theme-default">
          <div
            className="ngdialog-overlay"
            onClick={entry.closeByDocument ? () => close(entry.id, false) : undefined}
          ></div>
          <div className="ngdialog-content">{entry.content}</div>
        </div>
      ))}
    </>
  );
}
