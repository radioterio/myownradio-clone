"use client";

// Keeps the route-scoped body class in sync on client-side navigations.
// (The server layout renders the correct class for the initial HTML.)
// Legacy: only "/" carries rootClass "image" (main.ang.js route config).

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function BodyClass() {
  const pathname = usePathname();

  useEffect(() => {
    document.body.classList.toggle("image", pathname === "/");
  }, [pathname]);

  return null;
}
