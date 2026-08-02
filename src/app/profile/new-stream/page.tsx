import type { Metadata } from "next";
import { getCollection } from "@/lib/api/endpoints/misc";
import { SITE_TITLE } from "@/lib/site";
import { ProfileShell } from "@/components/profile/ProfileShell";
import { StreamForm } from "@/components/profile/StreamForm";

export const metadata: Metadata = { title: `Create new radio station on ${SITE_TITLE}` };

export default async function NewStreamPage() {
  const collection = await getCollection();
  const categories = collection.ok ? collection.data.categories : [];
  const accessList = collection.ok ? collection.data.access : [];

  return (
    <ProfileShell>
      <StreamForm mode="create" categories={categories} accessList={accessList} />
    </ProfileShell>
  );
}
