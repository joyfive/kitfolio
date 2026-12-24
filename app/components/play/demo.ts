/* 플레이그라운드 예시가 함께 쓰는 작은 도구 */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

/** value: 무대 아래 자에서 고른 값. 자가 없는 요소는 쓰지 않는다. */
export type DemoProps = { value: number };
export const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");
export const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** 언마운트와 다시 시작을 챙기는 타이머 */
export function useTimer() {
  const id = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = useCallback(() => {
    if (id.current) clearTimeout(id.current);
    id.current = null;
  }, []);
  const start = useCallback(
    (fn: () => void, ms: number) => {
      clear();
      id.current = setTimeout(fn, ms);
    },
    [clear],
  );
  useEffect(() => clear, [clear]);
  return { start, clear };
}

/** 0에서 1까지 흐르는 진행률. go 는 지금 값에서 이어서 움직이고, 화면을 떠나면 멈춘다. */
export function useProgress(first = 0) {
  const [p, setP] = useState(first);
  const now = useRef(first);
  const raf = useRef(0);
  const set = useCallback((v: number) => {
    cancelAnimationFrame(raf.current);
    now.current = v;
    setP(v);
  }, []);
  const go = useCallback((to: number, ms: number, done?: () => void, ease: (t: number) => number = (t) => t) => {
    cancelAnimationFrame(raf.current);
    const from = now.current;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      now.current = from + (to - from) * ease(k);
      setP(now.current);
      if (k < 1) raf.current = requestAnimationFrame(tick);
      else done?.();
    };
    raf.current = requestAnimationFrame(tick);
  }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return { p, go, set };
}
export const glide = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
