import { OG_SIZE, toolOgImage } from "../../lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Korea Severance Pay Calculator | Kitfolio";

export default function Image() {
  return toolOgImage("severance-pay-calculator", "en");
}
