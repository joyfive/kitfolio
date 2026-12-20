import ImagePromptGenerator from "../components/ImagePromptGenerator";
import JsonLd from "../components/JsonLd";
import { buildToolMetadata, toolJsonLd } from "../lib/content";

export const metadata = buildToolMetadata("image-prompt-generator", "ko");

export default function Page() {
  return (
    <>
      <JsonLd data={toolJsonLd("image-prompt-generator", "ko")} />
      <ImagePromptGenerator />
    </>
  );
}
