"use client";

// The profile sidebar (views/blocks/nav.html): three groups with icons, counts
// right-aligned, active-tab classes on the <li> elements.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { T } from "@/lib/i18n/T";
import { useAccount } from "@/components/shell/AccountProvider";

function NavLi({
  activeTab,
  children,
}: {
  activeTab: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = new RegExp(activeTab).test(pathname);
  return <li className={active ? "active" : undefined}>{children}</li>;
}

export function ProfileNav() {
  const account = useAccount();
  const user = account.user as (typeof account.user & { unused_count?: number }) | null;

  return (
    <nav className="main">
      <div className="nav-wrap">
        <ul className="main-menu">
          <li>
            <Link href="/profile/">
              <i className="icon-account-child"></i>
              <T k="FR_PROFILE_MY" />
            </Link>
            <ul className="sub-menu">
              <NavLi activeTab="^\/profile\/edit">
                <Link href="/profile/edit">
                  <T k="FR_PROFILE_EDIT" />
                </Link>
              </NavLi>
              <NavLi activeTab="^\/profile\/password">
                <Link href="/profile/password">
                  <T k="FR_PROFILE_PASSWORD_CHANGE" />
                </Link>
              </NavLi>
            </ul>
          </li>
          <li>
            <Link href="/profile/tracks">
              <i className="icon-music"></i>
              <T k="FR_PROFILE_MY_TRACKS" />
            </Link>
            <ul className="sub-menu">
              <NavLi activeTab="^\/profile\/tracks\/$">
                <Link href="/profile/tracks/">
                  <span className="grey right">{user?.tracks_count}</span>
                  <T k="FR_PROFILE_ALL_TRACKS" />
                </Link>
              </NavLi>
              <NavLi activeTab="^\/profile\/tracks\/unused">
                <Link href="/profile/tracks/unused">
                  <span className="grey right">{user?.unused_count}</span>
                  <T k="FR_PROFILE_UNUSED_TRACKS" />
                </Link>
              </NavLi>
            </ul>
          </li>
          <li>
            <Link href="/profile/streams">
              <i className="icon-wifi-tethering"></i>
              <T k="FR_PROFILE_MY_CHANNELS" />
            </Link>
            <ul className="sub-menu">
              <NavLi activeTab="^\/profile\/new-stream$">
                <Link href="/profile/new-stream">
                  <T k="FR_PROFILE_NEW_CHANNEL" />
                </Link>
              </NavLi>
              {account.streams.map((stream) => (
                <NavLi key={stream.sid} activeTab={`^\\/profile\\/streams\\/${stream.sid}$`}>
                  <Link href={`/profile/streams/${stream.sid}`}>
                    <span className="grey right">{stream.tracks_count}</span>
                    {stream.name}
                  </Link>
                </NavLi>
              ))}
            </ul>
          </li>
        </ul>
      </div>
    </nav>
  );
}
