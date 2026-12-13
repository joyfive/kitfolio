import { OG_SIZE, toolOgImage } from "../../lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Korean Romanizer | Kitfolio";

export default function Image() {
  return toolOgImage("korean-romanizer", "en");
}
