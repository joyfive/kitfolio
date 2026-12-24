import { notFound } from "next/navigation";
import JsonLd from "../../../components/JsonLd";
import EpisodePage from "../../../components/play/EpisodePage";
import { EPISODES, buildPlayMetadata, episodeJsonLd, episodePath, getEpisode } from "../../../lib/play/web";

type Props = { params: Promise<{ episode: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return EPISODES.map((e) => ({ episode: e.slug }));
}

export async function generateMetadata({ params }: Props) {
  const ep = getEpisode((await params).episode);
  return ep ? buildPlayMetadata(episodePath(ep.slug), ep.seo) : {};
}

export default async function Page({ params }: Props) {
  const ep = getEpisode((await params).episode);
  if (!ep) notFound();
  return (
    <>
      <JsonLd data={episodeJsonLd(ep)} />
      <EpisodePage ep={ep} />
    </>
  );
}
