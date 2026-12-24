import { OG_SIZE, playOgImage } from "../../../lib/og";
import { EPISODES, getEpisode } from "../../../lib/play/web";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "UI 플레이그라운드 | Kitfolio";

export function generateStaticParams() {
  return EPISODES.map((e) => ({ episode: e.slug }));
}

export default async function Image({ params }: { params: Promise<{ episode: string }> }) {
  const ep = getEpisode((await params).episode);
  return playOgImage(ep?.ogTitle ?? "UI 플레이그라운드", ep?.items.length);
}
