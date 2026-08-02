import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getStreamOne } from "@/lib/api/endpoints/channels";
import { getCollection } from "@/lib/api/endpoints/misc";
import { SITE_TITLE } from "@/lib/site";
import { ProfileShell } from "@/components/profile/ProfileShell";
import { StreamPlaylist } from "@/components/profile/StreamPlaylist";

export const metadata: Metadata = { title: `Your radio stations on ${SITE_TITLE}` };

export default async function StreamPlaylistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [streamResult, collection] = await Promise.all([getStreamOne(id), getCollection()]);
  if (!streamResult.ok) redirect("/profile/streams/");

  const groups = collection.ok ? collection.data.groups : [];

  return (
    <ProfileShell>
      <StreamPlaylist
        streamId={streamResult.data.sid}
        initialStream={streamResult.data}
        groups={groups}
      />
    </ProfileShell>
  );
}
