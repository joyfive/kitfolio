/** 플레이그라운드 예시 안에서 쓰는 선 아이콘. 영상 원본과 같은 모양이다. */
const PATHS = {
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  check: "M4 13l5.500 5.500L20 7",
  heart: "M12 20S4 15 4 9a4 4 0 0 1 8-1.500a4 4 0 0 1 8 1.500c0 6-8 11-8 11z",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  next: "M5 6l6 6-6 6M13 6l6 6-6 6",
  arrow: "M5 12h14M13 6l6 6-6 6",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  share: "M12 4v11M7.500 8.500L12 4l4.500 4.500M5 14v6h14v-6",
  down: "M12 4v11M7 11l5 5 5-5M5 20h14",
} as const;
export type PlayIconName = keyof typeof PATHS;

export function PlayIcon({ n, size = 24, stroke = 2.4, className, draw }: { n: PlayIconName; size?: number; stroke?: number; className?: string; draw?: boolean }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[n]} {...(draw ? { pathLength: 1 } : {})} />
    </svg>
  );
}

export function Cup({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
      <path d="M58 52h84l-11 112a10 10 0 0 1-10 9H79a10 10 0 0 1-10-9z" fill="#fff" />
      <path d="M63 98h74l-6 64a8 8 0 0 1-8 8H77a8 8 0 0 1-8-8z" fill="#B98A5E" />
      <rect x="50" y="42" width="100" height="16" rx="8" fill="var(--color-navy)" />
      <path d="M108 42l10-28" stroke="var(--color-navy)" strokeWidth="7" strokeLinecap="round" />
      <rect x="76" y="106" width="20" height="20" rx="5" fill="#fff" opacity=".45" transform="rotate(-12 86 116)" />
      <rect x="103" y="112" width="20" height="20" rx="5" fill="#fff" opacity=".45" transform="rotate(14 113 122)" />
    </svg>
  );
}
