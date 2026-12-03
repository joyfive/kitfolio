import { OG_SIZE, toolOgImage } from "../lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "사진 용량 줄이기 | Kitfolio";

export default function Image() {
  return toolOgImage("image-optimizer", "ko");
}
