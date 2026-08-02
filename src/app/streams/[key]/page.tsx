import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getChannelOne, getSimilarChannels } from "@/lib/api/endpoints/channels";
import { SITE_TITLE } from "@/lib/site";
import { StreamPage } from "@/components/channel/StreamPage";

type Params = { params: Promise<{ key: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { key } = await params;
  const result = await getChannelOne(decodeURIComponent(key));
  if (!result.ok) return { title: SITE_TITLE };

  const channel = result.data.channel;
  const description = channel.info ?? "";

  // Port of meta.stream.tmpl (og:type music.radio_station, twitter:player and
  // og:audio pointing at the legacy /widget/ embed, fb:app_id).
  return {
    title: `${channel.name} on ${SITE_TITLE}`,
    description,
    keywords: channel.hashtags,
    openGraph: {
      title: channel.name,
      description,
      images: channel.cover_url ? [channel.cover_url] : undefined,
      type: "music.radio_station",
    },
    twitter: {
      title: channel.name,
      description,
    },
    other: {
      "twitter:player": `/widget/?stream_id=${channel.sid}&auto=1`,
      "fb:app_id": "731742683610572",
      "og:audio": `/widget/?stream_id=${channel.sid}&auto=1`,
      "og:audio:type": "audio/vnd.facebook.bridge",
    },
  };
}

export default async function ChannelPage({ params }: Params) {
  const { key } = await params;
  const decoded = decodeURIComponent(key);
  const [channelResult, similarResult] = await Promise.all([
    getChannelOne(decoded),
    getSimilarChannels(decoded),
  ]);

  // Legacy: failed channel resolve navigates to /streams/.
  if (!channelResult.ok) redirect("/streams/");

  const similar = similarResult.ok ? similarResult.data.channels.items : [];

  return (
    <StreamPage
      initialChannel={channelResult.data.channel}
      owner={channelResult.data.owner}
      initialSimilar={similar}
    />
  );
}
