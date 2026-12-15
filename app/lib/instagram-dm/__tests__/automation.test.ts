import assert from "node:assert/strict";
import { test } from "node:test";
import { handleEvent } from "../automation";
import { instagramEvents } from "../events";
import type { MetaClient } from "../meta";
import { instagramPostKey, type notion } from "../notion";
import type { store } from "../store";
import type { Rule, Session } from "../types";

const account = "100";
const comment = { type: "comment", sender: "200", media: "300", comment: "400" } as const;
const rule: Rule = {
  id: "notion-rule", title: "테스트 게시물", initial_text: "첫 메시지",
  success_text: "자료가 준비됐어요.", link_title: "자료 열기", link_url: "https://kitfolio.app/prompts",
};

function fixture(result: boolean | undefined) {
  let session: Session | undefined;
  let following = result;
  const deliveries: unknown[] = [];
  const history: Session["state"][] = [];
  const records: typeof notion = {
    getRule: async (_handle, permalink) => instagramPostKey(await permalink()) === "selected" ? rule : undefined,
    getSettings: async () => ({ check_title: "팔로우 확인", failure_text: "팔로우 확인이 되지 않았어요." }),
    createHistory: async () => "notion-history",
    updateHistory: async (entry) => { history.push(entry.state); },
  };
  const db: typeof store = {
    beginComment: async (fields) => {
      if (session) return undefined;
      session = {
        state: "initial_sending", id: "session", button_token: "00000000-0000-0000-0000-000000000001",
        updated_at: new Date().toISOString(), created_at: new Date().toISOString(), etag: "etag", last_error: null, ...fields,
      };
      return session;
    },
    findSession: async (target, media, sender, token) =>
      session?.account_id === target && session.media_id === media && session.sender_id === sender && session.button_token === token &&
        ["awaiting_check", "not_following", "lookup_error"].includes(session.state) ? session : undefined,
    transition: async (current, patch) => {
      if (session?.etag !== current.etag) return undefined;
      session = { ...session, ...patch, etag: session.etag + "x" };
      return session;
    },
  };
  const instagram: MetaClient = {
    permalink: async (media) => `https://www.instagram.com/p/${media === comment.media ? "selected" : "other"}/`,
    follows: async () => {
      if (following === undefined) throw new Error("API temporarily unavailable");
      return following;
    },
    send: async (_, body) => { deliveries.push(body); },
  };
  return {
    deliveries, db, instagram, records, history,
    setFollowing: (next: boolean) => { following = next; },
    session: () => session!,
    check: () => ({
      type: "check" as const, sender: comment.sender, media: comment.media, timestamp: Date.now(), token: session!.button_token,
    }),
  };
}

test("any commenter on the selected post gets at most one initial DM with the follow button", async () => {
  const f = fixture(false);
  await handleEvent(account, "hobeomnim", { ...comment, media: "301" }, f.instagram, f.db, f.records);
  await Promise.all([comment, { ...comment, comment: "401" }].map((event) =>
    handleEvent(account, "hobeomnim", event, f.instagram, f.db, f.records)));
  assert.deepEqual(f.deliveries, [{
    recipient: { comment_id: "400" },
    message: {
      text: "첫 메시지",
      quick_replies: [{ content_type: "text", title: "팔로우 확인", payload: `kitfolio_follow:300:${f.session().button_token}` }],
    },
  }]);
});

test("only a fresh tap from the commenter may check again and receive one URL button", async () => {
  const f = fixture(false);
  await handleEvent(account, "hobeomnim", comment, f.instagram, f.db, f.records);
  const firstTap = f.check();
  await handleEvent(account, "hobeomnim", { ...firstTap, sender: "999" }, f.instagram, f.db, f.records);
  await handleEvent(account, "hobeomnim", { ...firstTap, timestamp: Date.now() - 25 * 3600_000 }, f.instagram, f.db, f.records);
  await handleEvent(account, "hobeomnim", firstTap, f.instagram, f.db, f.records);
  const retryTap = f.check();
  assert.notEqual(retryTap.token, firstTap.token);
  assert.match(JSON.stringify(f.deliveries[1]), /팔로우 확인이 되지 않았어요/);
  f.setFollowing(true);
  await Promise.all([firstTap, retryTap, retryTap].map((event) => handleEvent(account, "hobeomnim", event, f.instagram, f.db, f.records)));
  assert.equal(f.deliveries.length, 3);
  assert.deepEqual(f.deliveries[2], {
    recipient: { id: "200" },
    message: { attachment: { type: "template", payload: {
      template_type: "button",
      text: rule.success_text,
      buttons: [{ type: "web_url", title: rule.link_title, url: rule.link_url }],
    } } },
  });
  assert.equal(f.session().state, "completed");
  assert.deepEqual(f.history, ["awaiting_check", "not_following", "completed"]);
});

test("profile API errors get a retry button and a diagnosis separate from a false result", async () => {
  const f = fixture(undefined);
  await handleEvent(account, "hobeomnim", comment, f.instagram, f.db, f.records);
  await handleEvent(account, "hobeomnim", f.check(), f.instagram, f.db, f.records);
  assert.match(JSON.stringify(f.deliveries[1]), /지금은 팔로우 여부를 확인할 수 없어요/);
  assert.match(f.session().last_error ?? "", /팔로우 조회 오류/);
});

test("an uncertain first send remains visible and isn't sent again on webhook replay", async () => {
  const f = fixture(undefined);
  let attempts = 0;
  const instagram = { ...f.instagram, send: async () => {
    attempts++;
    throw new Error("Connection timed out");
  } };
  await handleEvent(account, "hobeomnim", comment, instagram, f.db, f.records);
  await handleEvent(account, "hobeomnim", comment, instagram, f.db, f.records);
  assert.equal(attempts, 1);
  assert.equal(f.session().state, "initial_error");
});

test("comment and Quick Reply data are accepted only for the configured account", () => {
  const timestamp = Date.now();
  const token = "00000000-0000-0000-0000-000000000001";
  const messaging = { sender: { id: "200" }, recipient: { id: account }, timestamp,
    message: { quick_reply: { payload: `kitfolio_follow:300:${token}` } } };
  const changes = [{ field: "comments", value: { id: "400", media: { id: "300" },
    from: { id: "200", username: "Tester" }, text: "❤️" } }];
  assert.deepEqual(instagramEvents({ object: "instagram", entry: [
    { id: "999", changes, messaging: [messaging] },
    { id: account, changes, messaging: [messaging, { ...messaging, recipient: { id: "999" } }] },
  ] }, account), [comment, { type: "check", sender: "200", media: "300", timestamp, token }]);
});

test("Instagram URLs map to the same post across URL forms", () => {
  assert.equal(instagramPostKey("https://instagram.com/reel/Ab_1/?igsh=123"), "Ab_1");
  assert.equal(instagramPostKey("https://www.instagram.com/p/Ab_1/"), "Ab_1");
  assert.equal(instagramPostKey("https://instagram.com.example.org/p/Ab_1/"), undefined);
});
