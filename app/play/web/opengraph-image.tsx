import { OG_SIZE, playOgImage } from "../../lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "한끗UI 플레이그라운드 | Kitfolio";

export default function Image() {
  return playOgImage("만져 보는 UI 인터랙션");
}
