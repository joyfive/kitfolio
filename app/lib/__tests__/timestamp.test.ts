import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { parseInput } from "../timestamp.ts";

// 2024-06-11T02:00:00Z
const S = 1718071200;

describe("parseInput: 자릿수로 단위 판별", () => {
  const cases: [string, string][] = [
    ["1718071200", "unix-s"],
    ["1718071200123", "unix-ms"],
    ["1718071200123456", "unix-us"],
    ["1718071200123456789", "unix-ns"],
    ["1718071200.123456", "unix-frac"],
  ];
  for (const [input, kind] of cases) {
    test(`${input} → ${kind}`, () => {
      const r = parseInput(input);
      assert.equal(r.kind, kind);
      assert.equal(r.unixSeconds, S);
    });
  }
  test("19자리 나노초도 정밀도 손실 없이 초로", () => {
    assert.equal(parseInput("1718071200999999999").unixSeconds, S);
  });
  test("경계: 11자리 초, 12자리 밀리초", () => {
    assert.deepEqual(parseInput("99999999999"), { kind: "unix-s", unixSeconds: 99999999999 });
    assert.deepEqual(parseInput("100000000000"), { kind: "unix-ms", unixSeconds: 100000000 });
  });
  test("Slack 구문과 날짜 문자열", () => {
    assert.equal(parseInput("<!date^1718071200^{date}|x>").unixSeconds, S);
    assert.equal(parseInput("2024-06-11T02:00:00Z").unixSeconds, S);
  });
});
