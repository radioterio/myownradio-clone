import type { Metadata } from "next";
import { getCollection } from "@/lib/api/endpoints/misc";
import { SITE_TITLE } from "@/lib/site";
import { EditProfileForm } from "@/components/profile/EditProfileForm";
import { ProfileShell } from "@/components/profile/ProfileShell";

export const metadata: Metadata = { title: `Edit profile details on ${SITE_TITLE}` };

export default async function EditProfilePage() {
  const collection = await getCollection();
  const countries = collection.ok ? collection.data.countries : [];

  return (
    <ProfileShell>
      <EditProfileForm countries={countries} />
    </ProfileShell>
  );
}
