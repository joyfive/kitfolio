import JsonLd from "../../components/JsonLd";
import PlayHome from "../../components/play/PlayHome";
import { PLAY_HOME, PLAY_WEB_PATH, buildPlayMetadata, playHomeJsonLd } from "../../lib/play/web";

export const metadata = buildPlayMetadata(PLAY_WEB_PATH, PLAY_HOME.seo);

export default function Page() {
  return (
    <>
      <JsonLd data={playHomeJsonLd()} />
      <PlayHome />
    </>
  );
}
