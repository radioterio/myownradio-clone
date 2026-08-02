"use client";

// Port of dBackgroundImage (site.js): preload the cover offscreen, then set it
// as background-image and fade the element to opacity 1 over 500ms. The blur
// comes from the vendored CSS (mask: url(/css/blur.svg)).

import { useEffect, useRef } from "react";

export function BgGradient({ imageUrl }: { imageUrl: string }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.opacity = "0";
    const img = new Image();
    img.onload = () => {
      el.style.backgroundImage = `url(${imageUrl})`;
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: "forwards" });
    };
    img.src = imageUrl;
    return () => {
      img.onload = null;
    };
  }, [imageUrl]);

  return (
    <div className="bg-gradient">
      <div className="bg-image" ref={ref}></div>
    </div>
  );
}
