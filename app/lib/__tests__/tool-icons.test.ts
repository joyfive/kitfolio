import assert from "node:assert/strict";
import { test } from "node:test";
import { TOOLS } from "../content.ts";
import { toolIcons } from "../../components/ToolIcon.tsx";

test("모든 도구에 공통 카드 아이콘이 등록되어 있다", () => {
  for (const { slug } of TOOLS) {
    assert.ok(
      toolIcons[slug as keyof typeof toolIcons],
      `ToolIcon.tsx에 ${slug}의 Phosphor 아이콘을 등록하세요.`,
    );
  }
  assert.deepEqual(Object.keys(toolIcons).sort(), TOOLS.map(({ slug }) => slug).sort());
});
