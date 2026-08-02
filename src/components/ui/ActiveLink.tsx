"use client";

// Port of the legacy `active-tab` directive (site.js): adds class "active" when
// the current URL matches the given regex.

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function ActiveLink({
  href,
  activeTab,
  className,
  tooltip,
  children,
}: {
  href: string;
  activeTab: string;
  className?: string;
  tooltip?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const active = new RegExp(activeTab).test(pathname);
  const classes = [className, active ? "active" : null].filter(Boolean).join(" ");
  const extra = tooltip ? { "mor-tooltip": tooltip } : {};

  return (
    <Link href={href} className={classes || undefined} {...extra}>
      {children}
    </Link>
  );
}
