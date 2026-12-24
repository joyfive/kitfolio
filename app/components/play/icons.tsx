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
  grip: "M5 9h14M5 15h14",
  close: "M6 6l12 12M18 6L6 18",
  bag: "M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0",
  folder: "M3.500 7V5.500h6l2 2.500h9V19h-17z",
  link: "M10 14a4 4 0 0 0 6 .400l3-3a4 4 0 0 0-5.700-5.700l-1.200 1.200M14 10a4 4 0 0 0-6-.400l-3 3a4 4 0 0 0 5.700 5.700l1.200-1.200",
  save: "M6 4h12v16l-6-4.500L6 20z",
  search: "M10.500 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 0 0 0-13zM15.500 15.500L20 20",
  eye: "M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z",
  alert: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 7.500v5M12 16v.300",
  bell: "M6 16v-5a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4",
  replay: "M5 12a7 7 0 1 0 2.500-5.300M5 4v4h4",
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

/* 여행지 그림은 사진을 대신하는 삽화라 팔레트 밖 색을 쓴다. 영상과 같은 그림이다. */
const LAND = {
  jeju: ["#BFE3F5", "#FFD27A", "#5FA36A", "#2F7D5B", "#2C7FB8"],
  busan: ["#FFD9C2", "#FF8E5E", "#5B7FC7", "#33539E", "#1F3B7A"],
  kyoto: ["#F9DDE4", "#F4A3B5", "#C9576C", "#8E3247", "#5A2234"],
  lisbon: ["#FDEBC0", "#F6B73C", "#E07A4B", "#B4512F", "#7A3320"],
} as const;
export type Place = keyof typeof LAND;

/** --dx 를 주면 산이 해보다 조금 더 움직여 깊이가 생긴다 */
export function Land({ k, className }: { k: Place; className?: string }) {
  const c = LAND[k];
  const shift = (n: number) => ({ transform: `translateX(calc(var(--dx, 0px) * ${n}))` });
  return (
    <svg className={className} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="300" fill={c[0]} />
      <circle cx="300" cy="78" r="36" fill={c[1]} style={shift(-0.4)} />
      <path d="M-60 220L90 110L170 180L240 96L460 230V300H-60z" fill={c[2]} style={shift(0.6)} />
      <path d="M-60 230Q110 170 220 220T460 214V300H-60z" fill={c[3]} style={shift(1)} />
      <path d="M0 268Q100 250 200 268T400 264V300H0z" fill={c[4]} />
    </svg>
  );
}
