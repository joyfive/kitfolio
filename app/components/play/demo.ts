/* 플레이그라운드 예시가 함께 쓰는 작은 도구 */
import { useCallback, useEffect, useRef, type CSSProperties } from "react";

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
