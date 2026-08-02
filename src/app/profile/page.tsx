import type { Metadata } from "next";
import { getCollection } from "@/lib/api/endpoints/misc";
import { SITE_TITLE } from "@/lib/site";
import { ProfileOverview } from "@/components/profile/ProfileOverview";
import { ProfileShell } from "@/components/profile/ProfileShell";

export const metadata: Metadata = { title: `Dashboard on ${SITE_TITLE}` };

export default async function ProfilePage() {
  const collection = await getCollection();
  const countries = collection.ok ? collection.data.countries : [];

  return (
    <ProfileShell>
      <ProfileOverview countries={countries} />
    </ProfileShell>
  );
}
