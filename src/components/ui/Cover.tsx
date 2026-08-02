"use client";

// Legacy cover block: `.cover[.dark] > img[fadein]` — the no-cover placeholder is
// the CSS background of .cover; the <img> is rendered only when a cover exists.
// [fadein] (common.css) keeps the img at opacity 0; legacy jQuery animates
// opacity → 1 over 300ms on load (functions.js), incl. the `complete` check.

import { useEffect, useRef, type ReactNode } from "react";

export function Cover({
  src,
  dark,
  children,
}: {
  src: string | null;
  dark?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={dark ? "cover dark" : "cover"}>
      {src ? <FadeInImg src={src} /> : null}
      {children}
    </div>
  );
}

export function FadeInImg({ src, alt = "" }: { src: string; alt?: string }) {
  const ref = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = ref.current;
    if (!img) return;
    const fadeIn = () => img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: "forwards" });
    if (img.complete) {
      fadeIn();
      return;
    }
    img.addEventListener("load", fadeIn, { once: true });
    return () => img.removeEventListener("load", fadeIn);
  }, [src]);

  return <img ref={ref} {...{ fadein: "" }} src={src} alt={alt} />;
}
