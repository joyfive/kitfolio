import { describe, test } from "node:test";
import assert from "node:assert/strict";
import KoreanLunarCalendar from "korean-lunar-calendar";
import { Lunar } from "lunar-javascript";
import {
  solarToLunar,
  lunarToSolar,
  hasLeapMonth,
  lunarMonthDays,
  yearGanzhi,
  isError,
  type LunarDate,
} from "../calendar.ts";
import { lunarYearMonths } from "../astro.ts";
import { buildRows } from "../../../../scripts/gen-lunar-table.ts";
import { LUNAR_YEARS } from "../table.ts";

const ymd = (e: number) => new Date(e * 86400000).toISOString().slice(0, 10);
const lunar = (s: string): LunarDate => {
  const [y, m, d, leap] = s.split(/[- ]/);
  return { year: +y, month: +m, day: +d, leap: leap === "윤" };
};

/*
  한국천문연구원 음양력 변환 결과 (https://astro.kasi.re.kr/life/pageView/8, 2026-12-03 조회).
  중국 음력(lunar-javascript, UTC+8)과 날짜·윤달이 갈리는 날과, 화면 예시에 쓰는 날.
*/
const KASI_SAMPLES: [string, string][] = [
  ["1997-02-07", "1996-12-30 평"],
  ["1997-02-08", "1997-01-01 평"], // 설날: 중국은 2월 7일
  ["2012-04-21", "2012-03-01 윤"], // 한국 윤3월, 중국 4월
  ["2012-05-21", "2012-04-01 평"], // 중국은 윤4월
  ["2012-06-19", "2012-04-30 평"],
  ["2017-06-24", "2017-05-01 윤"], // 한국 윤5월, 중국 6월
  ["2017-07-23", "2017-06-01 평"], // 중국은 윤6월
  ["2027-02-06", "2026-12-30 평"],
  ["2027-02-07", "2027-01-01 평"], // 설날: 중국은 2월 6일
  ["2028-01-26", "2027-12-30 평"],
  ["2028-01-27", "2028-01-01 평"], // 설날: 중국은 1월 26일
  ["2050-02-21", "2050-01-30 평"],
  ["2050-02-22", "2050-02-01 평"],
  ["2026-10-10", "2026-08-30 평"],
  ["2026-10-11", "2026-09-01 평"],
  // 화면 예시·가이드에 쓰는 날
  ["2026-04-28", "2026-03-12 평"],
  ["2027-04-18", "2027-03-12 평"],
  ["2026-08-18", "2026-07-06 평"],
  ["2025-07-09", "2025-06-15 평"],
  ["2025-08-08", "2025-06-15 윤"],
  ["2026-01-20", "2025-12-02 평"],
];

describe("한국천문연구원 대조", () => {
  for (const [solar, expected] of KASI_SAMPLES) {
    test(`${solar} = 음력 ${expected}`, () => {
      const [y, m, d] = solar.split("-").map(Number);
      const r = solarToLunar(y, m, d);
      assert.deepEqual(r, lunar(expected.replace(" 평", "").replace(" 윤", " 윤")));
      const e = lunar(expected.replace(" 평", ""));
      const back = lunarToSolar(e.year, e.month, e.day, e.leap);
      assert.ok(!isError(back));
      assert.equal(`${back.year}-${String(back.month).padStart(2, "0")}-${String(back.day).padStart(2, "0")}`, solar);
    });
  }
  test("중국 음력과는 실제로 다르다 (2027 설날)", () => {
    assert.equal(Lunar.fromYmd(2027, 1, 1).getSolar().toYmd(), "2027-02-06");
  });
});

describe("표 = 한국천문연구원 기반 표 (1901~2050 매일)", () => {
  test("양력 1901-01-01 ~ 2050-12-31 의 모든 날", () => {
    const c = new KoreanLunarCalendar();
    for (let day = Date.UTC(1901, 0, 1) / 86400000; day <= Date.UTC(2050, 11, 31) / 86400000; day++) {
      const d = new Date(day * 86400000);
      const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, dd = d.getUTCDate();
      assert.ok(c.setSolarDate(y, m, dd));
      const k = c.getLunarCalendar();
      const r = solarToLunar(y, m, dd);
      assert.ok(!isError(r));
      if (r.year !== k.year || r.month !== k.month || r.day !== k.day || r.leap !== !!k.intercalation) {
        assert.fail(`${ymd(day)}: ${JSON.stringify(r)} vs ${JSON.stringify(k)}`);
      }
    }
  });
});

describe("한국 표준시 합삭·중기 계산 = 한국천문연구원 기반 표", () => {
  // 2050~2100년 표는 이 계산으로 만든다. 한국 표준시를 쓴 시기 전체에서 표와 같은지 확인한다.
  const ranges: [number, number, number][] = [
    [1912, 1953, 9],
    [1954, 1961, 8.5],
    [1962, 2049, 9],
  ];
  for (const [from, to, offset] of ranges) {
    test(`${from}~${to}년 (UTC+${offset}) 모든 달의 초하루`, () => {
      for (let y = from; y <= to; y++) {
        for (const s of lunarYearMonths(y, offset)) {
          const c = new KoreanLunarCalendar();
          assert.ok(c.setLunarDate(s.year, s.month, 1, s.leap), `${y}-${s.month}${s.leap ? "L" : ""}`);
          const k = c.getSolarCalendar();
          assert.equal(ymd(s.start), `${k.year}-${String(k.month).padStart(2, "0")}-${String(k.day).padStart(2, "0")}`);
        }
      }
    });
  }
  test("같은 계산을 UTC+8 로 하면 lunar-javascript(중국 음력)와 같다 (1962~2100)", () => {
    for (let y = 1962; y <= 2100; y++) {
      for (const s of lunarYearMonths(y, 8)) {
        assert.equal(ymd(s.start), Lunar.fromYmd(s.year, s.leap ? -s.month : s.month, 1).getSolar().toYmd());
      }
    }
  });
  test("table.ts 가 생성 스크립트 결과와 같다", () => {
    assert.deepEqual(LUNAR_YEARS.map((r) => [...r]), buildRows());
  });
});

describe("변환 동작", () => {
  test("범위", () => {
    assert.equal(solarToLunar(1900, 12, 31), "outOfRange");
    assert.equal(solarToLunar(2101, 1, 1), "outOfRange");
    assert.ok(!isError(solarToLunar(1901, 1, 1)));
    assert.ok(!isError(solarToLunar(2100, 12, 31)));
    assert.equal(lunarToSolar(2100, 12, 29, false), "outOfRange");
  });
  test("없는 날짜", () => {
    assert.equal(solarToLunar(2026, 2, 30), "invalidDate");
    assert.equal(lunarToSolar(2026, 6, 15, true), "invalidDate");
  });
  test("윤달과 달 길이", () => {
    assert.equal(hasLeapMonth(2025, 6), true);
    assert.equal(hasLeapMonth(2026, 6), false);
    assert.equal(hasLeapMonth(2012, 3), true);
    assert.equal(hasLeapMonth(2017, 5), true);
    for (let y = 1901; y <= 2100; y++) for (let m = 1; m <= 12; m++) assert.ok([29, 30].includes(lunarMonthDays(y, m, false)));
  });
  test("간지·띠", () => {
    assert.deepEqual(yearGanzhi(2026), { ganzhi: "丙午", animal: 6 });
    assert.deepEqual(yearGanzhi(2025), { ganzhi: "乙巳", animal: 5 });
    assert.deepEqual(yearGanzhi(1984), { ganzhi: "甲子", animal: 0 });
  });
  test("요일", () => {
    const r = lunarToSolar(2026, 3, 12, false);
    assert.ok(!isError(r));
    assert.equal(r.weekday, 2); // 화요일 (한국천문연구원 조회 결과와 같음)
  });
});
