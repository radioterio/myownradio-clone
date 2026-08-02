"use client";

// Port of the legacy toast system (popup.ang.js + views/blocks/popup.html +
// modules/popup.less): items slide in from left:400px → 0 over 200ms, auto-slide
// out after `hideAfter` (default 5000ms), click dismisses. Content is HTML.

import { useEffect, useState } from "react";
import { tr } from "@/lib/i18n";

type ToastItem = { id: number; html: string; hideAfter: number };

let nextId = 1;
let listeners: Array<(items: ToastItem[]) => void> = [];
let items: ToastItem[] = [];

function emit() {
  for (const listener of listeners) listener(items);
}

export const toast = {
  message(html: string, hideAfter = 5000) {
    items = [...items, { id: nextId++, html, hideAfter }];
    emit();
  },
  tr(key: string, args?: unknown, hideAfter = 5000) {
    const value = tr(key, args);
    if (typeof value === "string") toast.message(value, hideAfter);
  },
};

function remove(id: number) {
  items = items.filter((item) => item.id !== id);
  emit();
}

function Toast({ item }: { item: ToastItem }) {
  const [left, setLeft] = useState(400);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const enter = requestAnimationFrame(() => setLeft(0));
    const hideTimer = window.setTimeout(() => setLeaving(true), item.hideAfter);
    return () => {
      cancelAnimationFrame(enter);
      window.clearTimeout(hideTimer);
    };
  }, [item.hideAfter]);

  useEffect(() => {
    if (!leaving) return;
    setLeft(400);
    const gone = window.setTimeout(() => remove(item.id), 400);
    return () => window.clearTimeout(gone);
  }, [leaving, item.id]);

  return (
    <div
      className="popup-item"
      style={{
        position: "relative",
        left,
        transition: leaving ? "left 400ms" : "left 200ms",
      }}
      onClick={() => setLeaving(true)}
    >
      <div className="table">
        <div className="row">
          <div className="image-logo"></div>
          <div className="text-wrap">
            <div className="text" dangerouslySetInnerHTML={{ __html: item.html }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ToastHost() {
  const [current, setCurrent] = useState<ToastItem[]>([]);

  useEffect(() => {
    const listener = (next: ToastItem[]) => setCurrent([...next]);
    listeners.push(listener);
    listener(items);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  return (
    <div className="popup-background">
      {current.map((item) => (
        <Toast key={item.id} item={item} />
      ))}
    </div>
  );
}
