import type { Metadata } from "next";
import { getCollection } from "@/lib/api/endpoints/misc";
import { SITE_TITLE } from "@/lib/site";
import { ProfileShell } from "@/components/profile/ProfileShell";
import { TracksPage } from "@/components/profile/TracksPage";

export const metadata: Metadata = { title: `Your tracks on ${SITE_TITLE}` };

export default async function AllTracksPage() {
  const collection = await getCollection();
  const groups = collection.ok ? collection.data.groups : [];

  return (
    <ProfileShell>
      <TracksPage unused={false} groups={groups} />
    </ProfileShell>
  );
}
