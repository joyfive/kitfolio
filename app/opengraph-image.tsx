import { OG_SIZE, hubOgImage } from "./lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Kitfolio | 필요한 도구를 찾아, 하던 일을 계속하세요.";

export default function Image() {
  return hubOgImage("ko");
}
