import KoreanRomanizer from "../../components/KoreanRomanizer";
import JsonLd from "../../components/JsonLd";
import { buildToolMetadata, toolJsonLd } from "../../lib/content";

export const metadata = buildToolMetadata("korean-romanizer", "en");

export default function Page() {
  return (
    <>
      <JsonLd data={toolJsonLd("korean-romanizer", "en")} />
      <KoreanRomanizer />
    </>
  );
}
