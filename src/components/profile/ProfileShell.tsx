// Shared layout of every /profile/* page: sidebar + white form-wrap card.
import type { ReactNode } from "react";
import { ProfileNav } from "./ProfileNav";

export function ProfileShell({ children }: { children: ReactNode }) {
  return (
    <div className="fixed-width">
      <div id="page-contents">
        <ProfileNav />
        <div className="form-wrap full-width">{children}</div>
      </div>
    </div>
  );
}
