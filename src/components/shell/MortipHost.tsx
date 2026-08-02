"use client";

// Port of the legacy tooltip engine (public/js/libs/mortip.js): ONE singleton
// `.mortip` node, document-delegated handlers for [mor-tooltip] (text, 500ms
// delay) and [mor-tooltip-url] (fetched HTML, 250ms delay), top/bottom flip at
// the viewport midpoint, identical offset math.

import { useEffect, useRef } from "react";

export function MortipHost() {
  const tipRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const tip = tipRef.current;
    if (!tip) return;
    const content = tip.querySelector<HTMLDivElement>(".content")!;
    const corner = tip.querySelector<HTMLDivElement>(".corner")!;

    let showDelay: number | null = null;
    let fetchTimer: number | null = null;
    let fetchController: AbortController | null = null;
    let fade: Animation | null = null;

    const resetDelay = () => {
      if (showDelay !== null) {
        window.clearTimeout(showDelay);
        showDelay = null;
      }
    };

    const stopFetch = () => {
      fetchController?.abort();
      fetchController = null;
      if (fetchTimer !== null) {
        window.clearTimeout(fetchTimer);
        fetchTimer = null;
      }
    };

    const hideTip = () => {
      resetDelay();
      fade?.cancel();
      tip.classList.remove("visible", "top", "bottom");
      tip.style.top = "";
      tip.style.left = "";
      tip.style.bottom = "";
      tip.style.right = "";
      tip.style.opacity = "0";
    };

    const showTip = (target: Element, contents: string, delay: number | undefined, raw: boolean) => {
      const rect = target.getBoundingClientRect();
      const scrollTop = window.scrollY;
      const scrollLeft = window.scrollX;
      const targetW = rect.width;
      const targetH = rect.height;
      const targetX1 = rect.left + scrollLeft;
      const targetY1 = rect.top + scrollTop;
      const targetY2 = targetY1 + targetH;
      const windowHeight = window.innerHeight;
      const documentWidth = document.documentElement.scrollWidth;

      if (raw) content.innerHTML = contents;
      else content.textContent = contents;

      const width = tip.offsetWidth;
      const newLeft = targetX1 + targetW / 2 - width / 2;
      const leftShift = Math.max(0, newLeft + width - documentWidth);
      const rightShift = Math.max(0, -newLeft);

      tip.style.left = `${newLeft - leftShift + rightShift}px`;

      if (targetY1 + targetH / 2 - scrollTop > windowHeight / 2) {
        tip.style.top = `${targetY1 - tip.offsetHeight - 8}px`;
        tip.classList.add("top");
      } else {
        tip.style.top = `${targetY2}px`;
        tip.classList.add("bottom");
      }

      corner.style.left = `${width / 2 + leftShift - rightShift}px`;

      resetDelay();
      showDelay = window.setTimeout(() => {
        tip.classList.add("visible");
        fade = tip.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: "forwards" });
      }, delay ?? 500);
    };

    const onOver = (event: Event) => {
      const target = event.target as Element | null;
      if (!target) return;

      const textEl = target.closest("[mor-tooltip]");
      if (textEl) {
        const text = textEl.getAttribute("mor-tooltip") ?? "";
        if (text) showTip(textEl, text, undefined, false);
        return;
      }

      const urlEl = target.closest("[mor-tooltip-url]");
      if (urlEl) {
        stopFetch();
        fetchTimer = window.setTimeout(() => {
          fetchController = new AbortController();
          fetch(urlEl.getAttribute("mor-tooltip-url")!, { signal: fetchController.signal })
            .then((res) => res.text())
            .then((data) => showTip(urlEl, data, 0, true))
            .catch(() => undefined);
        }, 250);
      }
    };

    const onOut = (event: Event) => {
      const target = event.target as Element | null;
      if (!target) return;
      if (target.closest("[mor-tooltip]") || target.closest("[mor-tooltip-url]")) {
        stopFetch();
        hideTip();
      }
    };

    document.addEventListener("mouseover", onOver, true);
    document.addEventListener("mouseout", onOut, true);
    document.addEventListener("click", onOut, true);
    return () => {
      document.removeEventListener("mouseover", onOver, true);
      document.removeEventListener("mouseout", onOut, true);
      document.removeEventListener("click", onOut, true);
      stopFetch();
      hideTip();
    };
  }, []);

  return (
    <div className="mortip" ref={tipRef} style={{ opacity: 0 }}>
      <div className="corner"></div>
      <div className="content"></div>
    </div>
  );
}
