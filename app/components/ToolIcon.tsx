import { TextAaIcon } from "@phosphor-icons/react/dist/ssr/TextAa";
import { FilePdfIcon } from "@phosphor-icons/react/dist/ssr/FilePdf";
import { ImageIcon } from "@phosphor-icons/react/dist/ssr/Image";
import { CropIcon } from "@phosphor-icons/react/dist/ssr/Crop";
import { IdentificationCardIcon } from "@phosphor-icons/react/dist/ssr/IdentificationCard";
import { PresentationChartIcon } from "@phosphor-icons/react/dist/ssr/PresentationChart";
import { TranslateIcon } from "@phosphor-icons/react/dist/ssr/Translate";
import { MagicWandIcon } from "@phosphor-icons/react/dist/ssr/MagicWand";
import { QrCodeIcon } from "@phosphor-icons/react/dist/ssr/QrCode";
import { ScanIcon } from "@phosphor-icons/react/dist/ssr/Scan";
import { GlobeHemisphereEastIcon } from "@phosphor-icons/react/dist/ssr/GlobeHemisphereEast";
import { ChatsCircleIcon } from "@phosphor-icons/react/dist/ssr/ChatsCircle";
import { TimerIcon } from "@phosphor-icons/react/dist/ssr/Timer";
import { ClockCountdownIcon } from "@phosphor-icons/react/dist/ssr/ClockCountdown";
import { CalendarDotsIcon } from "@phosphor-icons/react/dist/ssr/CalendarDots";
import { ClockUserIcon } from "@phosphor-icons/react/dist/ssr/ClockUser";
import { CalendarCheckIcon } from "@phosphor-icons/react/dist/ssr/CalendarCheck";
import { WalletIcon } from "@phosphor-icons/react/dist/ssr/Wallet";
import { CoinsIcon } from "@phosphor-icons/react/dist/ssr/Coins";
import { PercentIcon } from "@phosphor-icons/react/dist/ssr/Percent";
import { ReceiptIcon } from "@phosphor-icons/react/dist/ssr/Receipt";
import { CalculatorIcon } from "@phosphor-icons/react/dist/ssr/Calculator";
import { HandCoinsIcon } from "@phosphor-icons/react/dist/ssr/HandCoins";
import { ChartBarIcon } from "@phosphor-icons/react/dist/ssr/ChartBar";
import { ChartPieSliceIcon } from "@phosphor-icons/react/dist/ssr/ChartPieSlice";
import { FunnelIcon } from "@phosphor-icons/react/dist/ssr/Funnel";
import { ChartLineUpIcon } from "@phosphor-icons/react/dist/ssr/ChartLineUp";
import { TrendUpIcon } from "@phosphor-icons/react/dist/ssr/TrendUp";
import { BracketsCurlyIcon } from "@phosphor-icons/react/dist/ssr/BracketsCurly";
import { ChatTeardropTextIcon } from "@phosphor-icons/react/dist/ssr/ChatTeardropText";
import { RulerIcon } from "@phosphor-icons/react/dist/ssr/Ruler";
import { GradientIcon } from "@phosphor-icons/react/dist/ssr/Gradient";
import { PaletteIcon } from "@phosphor-icons/react/dist/ssr/Palette";
import { BrowsersIcon } from "@phosphor-icons/react/dist/ssr/Browsers";
import { CodeIcon } from "@phosphor-icons/react/dist/ssr/Code";
import { CircleHalfIcon } from "@phosphor-icons/react/dist/ssr/CircleHalf";
import { EyeIcon } from "@phosphor-icons/react/dist/ssr/Eye";
import { TextTIcon } from "@phosphor-icons/react/dist/ssr/TextT";
import { ListChecksIcon } from "@phosphor-icons/react/dist/ssr/ListChecks";

export const toolIcons = {
  "character-counter": TextAaIcon,
  "pdf-tools": FilePdfIcon,
  "image-optimizer": ImageIcon,
  "image-resizer-cropper": CropIcon,
  "resume-builder": IdentificationCardIcon,
  "portfolio-builder": PresentationChartIcon,
  "korean-romanizer": TranslateIcon,
  "image-prompt-generator": MagicWandIcon,
  "qr-code-generator": QrCodeIcon,
  "qr-code-reader": ScanIcon,
  "kst-utc-converter": GlobeHemisphereEastIcon,
  "slack-timestamp-converter": ChatsCircleIcon,
  "time-calculator": TimerIcon,
  "time-converter": ClockCountdownIcon,
  "lunar-solar-converter": CalendarDotsIcon,
  "flex-work-calculator": ClockUserIcon,
  "annual-leave-calculator": CalendarCheckIcon,
  "salary-calculator": WalletIcon,
  "severance-pay-calculator": CoinsIcon,
  "freelancer-tax-calculator": PercentIcon,
  "income-tax-calculator": ReceiptIcon,
  "vat-calculator": CalculatorIcon,
  "unemployment-benefit-calculator": HandCoinsIcon,
  "ad-metrics-calculator": ChartBarIcon,
  "ad-budget-pacing-calculator": ChartPieSliceIcon,
  "funnel-conversion-calculator": FunnelIcon,
  "growth-rate-calculator": ChartLineUpIcon,
  "cagr-calculator": TrendUpIcon,
  "json-formatter": BracketsCurlyIcon,
  "slack-message-builder": ChatTeardropTextIcon,
  "css-unit-converter": RulerIcon,
  "css-gradient": GradientIcon,
  "tailwind-palette-generator": PaletteIcon,
  "open-graph-preview": BrowsersIcon,
  "html-accessibility-checker": CodeIcon,
  "color-contrast-checker": CircleHalfIcon,
  "color-blindness-simulator": EyeIcon,
  "text-scaling-checker": TextTIcon,
  "accessibility-checklist": ListChecksIcon,
} as const;

export default function ToolIcon({ slug }: { slug: string }) {
  const Icon = toolIcons[slug as keyof typeof toolIcons];
  if (!Icon) return null;
  return <Icon className="tool-icon" weight="duotone" size={26} aria-hidden="true" />;
}
