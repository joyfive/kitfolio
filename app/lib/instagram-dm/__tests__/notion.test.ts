import assert from "node:assert/strict";
import { test } from "node:test";
import { notion } from "../notion";

const rich = (plain_text: string) => ({ rich_text: [{ plain_text }] });

test("reads a Notion rule by account and canonical post URL, and links the history row", async (t) => {
  const env = {
    INSTAGRAM_DM_NOTION_TOKEN: "test-token",
    INSTAGRAM_DM_NOTION_RULES_ID: "rules",
    INSTAGRAM_DM_NOTION_HISTORY_ID: "history",
    INSTAGRAM_DM_ACCOUNT_HANDLE: "hobeomnim",
  };
  for (const [name, value] of Object.entries(env)) {
    const old = process.env[name];
    process.env[name] = value;
    t.after(() => {
      if (old === undefined) delete process.env[name];
      else process.env[name] = old;
    });
  }
  const properties = {
    "이름": { title: [{ plain_text: "테스트 릴스" }] },
    "게시 계정": rich("@HOBEOMNIM"),
    "게시물 링크": { url: "https://www.instagram.com/reel/sample/?igsh=123" },
    "첫 DM": rich("첫 답장"),
    "성공 DM": rich("링크를 보내요"),
    "링크 버튼": rich("자료 열기"),
    "성공 링크": { url: "https://kitfolio.app/prompts" },
    "테스트 댓글 계정": rich("@Herlines.en, @marginnotes.en"),
  };

  const request = t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    if (url.endsWith("/query")) {
      assert.deepEqual(body.filter.and, [
        { property: "유형", select: { equals: "게시물" } },
        { property: "활성", checkbox: { equals: true } },
      ]);
      return Response.json({
        results: [
          { id: "rule", properties },
          { id: "other", properties: { ...properties, "게시 계정": rich("@someone") } },
        ],
        next_cursor: null,
      });
    }
    assert.equal(url, "https://api.notion.com/v1/pages");
    assert.deepEqual(body.parent, { type: "data_source_id", data_source_id: "history" });
    assert.deepEqual(body.properties["자동 DM 규칙"], { relation: [{ id: "rule" }] });
    return Response.json({ id: "log" });
  });

  const rule = await notion.getRule(async () => "https://instagram.com/p/sample");
  assert.ok(rule);
  assert.equal(rule.id, "rule");
  assert.deepEqual(rule.test_usernames, ["herlines.en", "marginnotes.en"]);
  const now = new Date().toISOString();
  assert.equal(await notion.createHistory({
    id: "session", account_id: "1", media_id: "2", sender_id: "3", rule_id: rule.id, button_token: "button",
    state: "initial_sending", last_error: null, created_at: now, updated_at: now, etag: "etag",
  }, rule), "log");
  assert.equal(request.mock.callCount(), 2);
});
