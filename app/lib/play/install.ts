/* 라이브러리 이름 → npm 패키지. 화면의 설치 명령 복사와 스킬 문서가 함께 쓴다.
   설치가 필요 없거나(브라우저 기능 · React) 설정이 따로 필요한 것(Tailwind CSS)은 null 로 적는다.
   공식 npm 등록 정보의 홈페이지와 대조함: 2026-12-25 */
const PACKAGES: Record<string, string | null> = {
  "@use-gesture/react": "@use-gesture/react",
  AutoAnimate: "@formkit/auto-animate",
  "Base UI": "@base-ui/react",
  "canvas-confetti": "canvas-confetti",
  cmdk: "cmdk",
  "dnd-kit": "@dnd-kit/core @dnd-kit/sortable",
  Downshift: "downshift",
  "Embla Carousel": "embla-carousel-react",
  Emblor: "emblor",
  GSAP: "gsap",
  "input-otp": "input-otp",
  "libphonenumber-js": "libphonenumber-js",
  Maskito: "@maskito/core @maskito/kit @maskito/react",
  "Maskito · Phone kit": "@maskito/core @maskito/react @maskito/phone @maskito/kit libphonenumber-js",
  Motion: "motion",
  "Next.js Image": null,
  NProgress: "nprogress",
  NumberFlow: "@number-flow/react",
  Plaiceholder: "plaiceholder sharp",
  "Radix Primitives": "radix-ui",
  "Radix Progress": "radix-ui",
  React: null,
  "React Aria Components": "react-aria-components",
  "React Hook Form": "react-hook-form",
  "react-circular-progressbar": "react-circular-progressbar",
  "react-countup": "react-countup",
  "react-loading-skeleton": "react-loading-skeleton",
  "react-number-format": "react-number-format",
  "react-parallax-tilt": "react-parallax-tilt",
  "react-textarea-autosize": "react-textarea-autosize",
  Recharts: "recharts",
  Sonner: "sonner",
  Swiper: "swiper",
  "Tailwind CSS": null,
  "TanStack Query": "@tanstack/react-query",
  Uppy: "@uppy/core @uppy/dashboard @uppy/tus",
  "use-long-press": "use-long-press",
  "View Transition API": null,
  visx: "@visx/xychart @react-spring/web",
  Zod: "zod",
  "zxcvbn-ts": "@zxcvbn-ts/core",
};

export const knowsLibrary = (name: string) => name in PACKAGES;

/** 설치 명령. 설치할 것이 없으면 undefined. */
export function installCommand({ name, use }: { name: string; use: string }): string | undefined {
  const p = PACKAGES[`${name} · ${use}`] ?? PACKAGES[name];
  return p ? `npm install ${p}` : undefined;
}
