/*
  음력 역법 계산 (생성 스크립트·테스트 전용, 화면 번들에는 들어가지 않는다)

  합삭(new moon)과 중기(principal solar term) 시각은 lunar-javascript 의 寿星 천문 알고리즘
  (ShouXingUtil.msaLonT · saLonT · dtT) 으로 구하고, 날짜 판정만 원하는 시간대로 한다.
  lunar-javascript 자체는 이 시각을 중국 표준시(UTC+8)로 날짜를 정하므로,
  한국 음력은 같은 시각을 한국 표준시(UTC+9)로 다시 판정해 만든다.

  역법 규칙 (현행 동아시아 태음태양력, 한국천문연구원 역서와 같은 규칙)
  · 한 달은 합삭이 든 날에 시작한다.
  · 동지(태양 황경 270°)가 든 달이 11월이다.
  · 동지 달에서 다음 동지 달 사이에 달이 13개면 윤년이고, 그 사이에서
    중기가 들지 않은 첫 달이 윤달(앞 달과 같은 번호)이다.
*/
import { ShouXingUtil } from "lunar-javascript";

const SXU = ShouXingUtil;

const J2000 = 2451545;
/** J2000 기준 일수 0 = 2000-01-01, Unix epoch 일수로 바꿀 때 더한다 */
const J2000_EPOCH_DAY = Date.UTC(2000, 0, 1) / 86400000;

/** k번째 합삭의 시각 (J2000 기준 일수, UT). k 는 2000-01 무렵을 0 으로 센다 */
function newMoonUT(k: number): number {
  const w = k * Math.PI * 2;
  const t = SXU.msaLonT(w) * 36525;
  return t - SXU.dtT(t);
}

/** k번째 절기(15° 간격)의 시각 (J2000 기준 일수, UT). k=0 은 1999년 춘분 무렵 */
function termUT(k: number): number {
  const w = (k * Math.PI) / 12;
  const t = SXU.saLonT(w) * 36525;
  return t - SXU.dtT(t);
}

/** UT 시각을 UTC+offset 시간대의 날짜(Unix epoch 일수)로 */
function dayOf(tUT: number, offsetHours: number): number {
  return Math.floor(tUT + offsetHours / 24 + 0.5) + J2000_EPOCH_DAY;
}

function epochDayOfJd(jdAbs: number): number {
  return jdAbs - J2000 + J2000_EPOCH_DAY;
}

/** epoch 일수 근처의 합삭 번호 (그 날 이전 가장 가까운 것부터 찾기용) */
function approxMoonIndex(epochDay: number): number {
  const jd = epochDay - J2000_EPOCH_DAY + J2000;
  return Math.floor((jd + 14 - 2451551) / 29.5306);
}

function approxTermIndex(epochDay: number): number {
  const jd = epochDay - J2000_EPOCH_DAY + J2000;
  return Math.floor(((jd + 7 - 2451259) / 365.2422) * 24);
}

export type LunarMonthSpan = {
  /** 음력 연도 (그 달이 속한 해) */
  year: number;
  month: number;
  leap: boolean;
  /** 초하루 (Unix epoch 일수) */
  start: number;
  days: number;
};

/** gregorian 연도의 동지 날짜 (epoch 일수) */
function winterSolsticeDay(gYear: number, offsetHours: number): number {
  const guess = Date.UTC(gYear, 11, 21) / 86400000;
  let k = approxTermIndex(guess);
  // 동지는 황경 270° = 춘분(k≡0 mod 24) 에서 18칸 뒤
  while (((k % 24) + 24) % 24 !== 18) k++;
  let d = dayOf(termUT(k), offsetHours);
  if (Math.abs(d - guess) > 10) {
    k -= 24;
    d = dayOf(termUT(k), offsetHours);
  }
  return d;
}

/** 날짜 day 이하에서 가장 늦은 합삭일 */
function newMoonOnOrBefore(day: number, offsetHours: number): { k: number; day: number } {
  let k = approxMoonIndex(day) + 1;
  while (dayOf(newMoonUT(k), offsetHours) > day) k--;
  return { k, day: dayOf(newMoonUT(k), offsetHours) };
}

/** [from, to) 에 중기(황경 30° 배수)가 드는가 */
function hasPrincipalTerm(from: number, to: number, offsetHours: number): boolean {
  let k = approxTermIndex(from) - 2;
  for (;;) {
    if (k % 2 === 0) {
      const d = dayOf(termUT(k), offsetHours);
      if (d >= to) return false;
      if (d >= from) return true;
    }
    k++;
  }
}

/**
 * 음력 연도 lunarYear 의 달 목록 (1월 ~ 12월, 윤달 포함).
 * offsetHours: 날짜를 판정할 시간대 (한국 9, 중국 8)
 */
export function lunarYearMonths(lunarYear: number, offsetHours: number): LunarMonthSpan[] {
  // lunarYear 1월은 (lunarYear-1) 동지 달의 두 달 뒤 (윤달이 끼면 달라진다)
  const spans: LunarMonthSpan[] = [];
  for (const gy of [lunarYear, lunarYear + 1]) {
    const ws1 = winterSolsticeDay(gy - 1, offsetHours);
    const ws2 = winterSolsticeDay(gy, offsetHours);
    const a = newMoonOnOrBefore(ws1, offsetHours);
    const b = newMoonOnOrBefore(ws2, offsetHours);
    const count = b.k - a.k;
    const starts: number[] = [];
    for (let k = a.k; k <= b.k; k++) starts.push(dayOf(newMoonUT(k), offsetHours));
    let leapIdx = -1;
    if (count === 13) {
      for (let i = 0; i < count; i++) {
        if (!hasPrincipalTerm(starts[i], starts[i + 1], offsetHours)) {
          leapIdx = i;
          break;
        }
      }
    }
    // i=0 은 11월. 번호 매기기
    let num = 11;
    let year = gy - 1;
    for (let i = 0; i < count; i++) {
      const leap = i === leapIdx;
      if (i > 0 && !leap) {
        num++;
        if (num === 13) {
          num = 1;
          year++;
        }
      }
      spans.push({ year, month: num, leap, start: starts[i], days: starts[i + 1] - starts[i] });
    }
  }
  // 중복 제거 후 lunarYear 만
  const seen = new Set<number>();
  return spans
    .filter((s) => s.year === lunarYear)
    .filter((s) => (seen.has(s.start) ? false : (seen.add(s.start), true)))
    .sort((x, y) => x.start - y.start);
}

export { epochDayOfJd };
