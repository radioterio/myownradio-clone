"use client";

// Port of the legacy mor-loader (loader.js): full-screen spinner shown only for
// operations flagged busy, with a 200ms delay before appearing. Markup copied
// from index.tmpl (`.busy-wrap.table > .row > .cell`).

import { useEffect, useState } from "react";
import { trs } from "@/lib/i18n";

let counter = 0;
let listeners: Array<(busy: boolean) => void> = [];

function emit() {
  const busy = counter > 0;
  for (const listener of listeners) listener(busy);
}

export function busyStart() {
  counter++;
  emit();
}

export function busyEnd() {
  counter = Math.max(0, counter - 1);
  emit();
}

export async function withBusy<T>(work: () => Promise<T>): Promise<T> {
  busyStart();
  try {
    return await work();
  } finally {
    busyEnd();
  }
}

export function BusyOverlay() {
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const listener = (next: boolean) => setBusy(next);
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  useEffect(() => {
    if (!busy) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(true), 200);
    return () => window.clearTimeout(timer);
  }, [busy]);

  if (!visible) return null;

  return (
    <div className="busy-wrap table">
      <div className="row">
        <div className="cell">
          <i className="icon-spinner9 rotate"></i>
          <br />
          <div
            className="loading"
            dangerouslySetInnerHTML={{ __html: trs("FR_AJAX_BUSY").toUpperCase() }}
          />
        </div>
      </div>
    </div>
  );
}
