import { OG_SIZE, toolOgImage } from "../lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "이미지 프롬프트 생성기 | Kitfolio";

export default function Image() {
  return toolOgImage("image-prompt-generator", "ko");
}
