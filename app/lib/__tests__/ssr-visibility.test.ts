/* ============================================================
   본문이 JS 없이도 보이는가

   라우트 전체를 감싸는 loading.tsx 를 두면 React 가 큰 본문을 <div hidden> 에 담아 보내고
   스크립트로 바꿔 끼운다. JS 를 실행하지 않는 크롤러는 로딩 화면만 보게 된다.
   모든 페이지가 정적 생성이라 라우트 로딩 화면이 필요하지 않으므로 파일 자체를 금지한다.
   ============================================================ */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("app 아래에 라우트 loading 파일이 없다", () => {
  const app = path.join(process.cwd(), "app");
  const found = (fs.readdirSync(app, { recursive: true }) as string[]).filter((f) =>
    /(^|[\\/])loading\.(tsx|jsx|ts|js)$/.test(f),
  );
  assert.deepEqual(found, []);
});
