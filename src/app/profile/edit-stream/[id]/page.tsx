import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getStreamOne } from "@/lib/api/endpoints/channels";
import { getCollection } from "@/lib/api/endpoints/misc";
import { SITE_TITLE } from "@/lib/site";
import { ProfileShell } from "@/components/profile/ProfileShell";
import { StreamForm } from "@/components/profile/StreamForm";

export const metadata: Metadata = { title: `Edit radio station details on ${SITE_TITLE}` };

export default async function EditStreamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [streamResult, collection] = await Promise.all([getStreamOne(id), getCollection()]);
  if (!streamResult.ok) redirect("/profile/streams/");

  const categories = collection.ok ? collection.data.categories : [];
  const accessList = collection.ok ? collection.data.access : [];

  return (
    <ProfileShell>
      <StreamForm
        mode="edit"
        initial={streamResult.data}
        categories={categories}
        accessList={accessList}
      />
    </ProfileShell>
  );
}
