import { OG_SIZE, hubOgImage } from "../lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Kitfolio | Find the tool. Get back to work.";

export default function Image() {
  return hubOgImage("en");
}
