import ImagePromptGenerator from "../../components/ImagePromptGenerator";
import JsonLd from "../../components/JsonLd";
import { buildToolMetadata, toolJsonLd } from "../../lib/content";

export const metadata = buildToolMetadata("image-prompt-generator", "en");

export default function Page() {
  return (
    <>
      <JsonLd data={toolJsonLd("image-prompt-generator", "en")} />
      <ImagePromptGenerator />
    </>
  );
}
