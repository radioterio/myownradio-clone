"use client";

// Port of ng-context-menu v1.0.1: the menu element gets class `open` and is
// positioned via margin-top/left at the cursor (clamped to the viewport);
// closes on any click, Escape, or another contextmenu.

import { useCallback, useEffect, useState } from "react";

export type ContextMenuState = {
  open: boolean;
  marginLeft: number;
  marginTop: number;
};

export function useContextMenu(menuSize: { width: number; height: number } = { width: 220, height: 300 }) {
  const [state, setState] = useState<ContextMenuState>({ open: false, marginLeft: 0, marginTop: 0 });

  const openAt = useCallback(
    (event: { pageX: number; pageY: number; preventDefault: () => void }) => {
      event.preventDefault();
      const doc = document.documentElement;
      const docLeft = window.pageXOffset - (doc.clientLeft || 0);
      const docTop = window.pageYOffset - (doc.clientTop || 0);
      const docWidth = doc.clientWidth + docLeft;
      const docHeight = doc.clientHeight + docTop;

      let left = Math.max(event.pageX - docLeft, 0);
      let top = Math.max(event.pageY - docTop, 0);
      if (menuSize.width + event.pageX > docWidth) {
        left -= menuSize.width + event.pageX - docWidth;
      }
      if (menuSize.height + event.pageY > docHeight) {
        top -= menuSize.height + event.pageY - docHeight;
      }

      setState({ open: true, marginLeft: left, marginTop: top });
    },
    [menuSize.width, menuSize.height],
  );

  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  useEffect(() => {
    if (!state.open) return;
    const onClick = () => close();
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keyup", onKeyUp);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keyup", onKeyUp);
    };
  }, [state.open, close]);

  return { state, openAt, close };
}
