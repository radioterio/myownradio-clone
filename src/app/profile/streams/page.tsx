import type { Metadata } from "next";
import { SITE_TITLE } from "@/lib/site";
import { MyStreamsTable } from "@/components/profile/MyStreamsTable";
import { ProfileShell } from "@/components/profile/ProfileShell";

export const metadata: Metadata = { title: `Your radio stations on ${SITE_TITLE}` };

export default function MyStreamsPage() {
  return (
    <ProfileShell>
      <MyStreamsTable />
    </ProfileShell>
  );
}
