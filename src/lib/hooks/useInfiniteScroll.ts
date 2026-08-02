"use client";

// Port of ng-infinite-scroll v1.0.0 semantics with infinite-scroll-distance="1":
// fire when the element's bottom is within one viewport height of the fold;
// when `disabled` flips back to false, re-check immediately (chain-loads until
// the viewport is full).

import { useEffect, type RefObject } from "react";

export function useInfiniteScroll(
  ref: RefObject<HTMLElement | null>,
  onLoad: () => void,
  disabled: boolean,
) {
  useEffect(() => {
    if (disabled) return;

    // Fire onLoad at most once per enabled period. onLoad flips the caller's
    // busy/disabled true, which tears this effect down; when the load finishes
    // and re-enables, the effect re-runs and `fired` resets — so chain-loading
    // still works, but a burst of scroll/resize events can't trigger multiple
    // overlapping loads for the same offset (duplicate-page append).
    let fired = false;
    const check = () => {
      const el = ref.current;
      if (!el || fired) return;
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const elementBottom = rect.bottom;
      if (elementBottom - windowHeight <= windowHeight) {
        fired = true;
        onLoad();
      }
    };

    check(); // immediate re-check on enable
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [ref, onLoad, disabled]);
}
