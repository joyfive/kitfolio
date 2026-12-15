import { randomUUID } from "node:crypto";
import type { Event } from "./events";
import { checkMessage, linkMessage, meta, MetaError } from "./meta";
import { notion, NotionError } from "./notion";
import { store } from "./store";
import type { Session } from "./types";

function errorLabel(error: unknown) {
  return error instanceof MetaError || error instanceof NotionError ? error.message : "외부 응답을 확인할 수 없음";
}

async function report(records: typeof notion, updated?: Session) {
  if (!updated) return;
  try {
    await records.updateHistory(updated);
  } catch (error) {
    // The durable state is already set. A history write failure must not retry a DM.
    console.error("Instagram DM history update failed", updated.id, errorLabel(error));
  }
}

async function deliver(
  db: typeof store,
  records: typeof notion,
  instagram: typeof meta,
  session: Session,
  recipient: { id: string } | { comment_id: string },
  message: unknown,
  outcome: { sent: Session["state"]; failed: Session["state"]; lookupError?: string },
) {
  try {
    await instagram.send(session.account_id, { recipient, message });
  } catch (error) {
    await report(records, await db.transition(session, { state: outcome.failed, last_error: errorLabel(error) }));
    return;
  }
  await report(records, await db.transition(session, { state: outcome.sent, last_error: outcome.lookupError ?? null }));
}

export async function handleEvent(
  account: string,
  event: Event,
  db = store,
  instagram = meta,
  records = notion,
) {
  const getRule = () => records.getRule(() => instagram.permalink(event.media));
  if (event.type === "comment") {
    const rule = await getRule();
    if (!rule || (rule.test_usernames.length && !rule.test_usernames.includes(event.username?.toLowerCase() ?? ""))) return;
    const settings = await records.getSettings();
    const session = await db.beginComment({
      account_id: account, media_id: event.media, sender_id: event.sender, rule_id: rule.id,
    });
    if (!session) return;

    let history_id: string;
    try {
      history_id = await records.createHistory(session, rule);
    } catch (error) {
      await db.transition(session, { state: "initial_error", last_error: `발송내역 생성 오류 · ${errorLabel(error)}` });
      console.error("Instagram DM history creation failed", session.id, errorLabel(error));
      return;
    }
    const ready = await db.transition(session, { history_id });
    if (!ready) return;
    await deliver(db, records, instagram, ready, { comment_id: event.comment },
      checkMessage(rule.initial_text, settings.check_title, session.media_id, session.button_token),
      { sent: "awaiting_check", failed: "initial_error" },
    );
    return;
  }

  const now = Date.now();
  if (event.timestamp < now - 24 * 3600_000 || event.timestamp > now + 60_000) return;
  const session = await db.findSession(account, event.media, event.sender, event.token);
  if (!session) return;
  const rule = await getRule();
  if (!rule || rule.id !== session.rule_id) return;
  const settings = await records.getSettings();
  const claimed = await db.transition(session, { state: "checking", last_error: null });
  if (!claimed) return;

  let following: boolean | undefined;
  let lookupError: string | undefined;
  try {
    following = await instagram.follows(event.sender);
  } catch (error) {
    lookupError = `팔로우 조회 오류 · ${errorLabel(error)}`;
  }

  if (following) {
    const sending = await db.transition(claimed, { state: "success_sending" });
    if (!sending) return;
    await deliver(db, records, instagram, sending, { id: event.sender },
      linkMessage(rule.success_text, rule.link_title, rule.link_url),
      { sent: "completed", failed: "success_error" },
    );
    return;
  }

  const retry = await db.transition(claimed, { state: "retry_sending", button_token: randomUUID() });
  if (!retry) return;
  const text = following === false
    ? settings.failure_text
    : "지금은 팔로우 여부를 확인할 수 없어요. 잠시 후 다시 확인해 주세요.";
  await deliver(db, records, instagram, retry, { id: event.sender },
    checkMessage(text, settings.check_title, session.media_id, retry.button_token),
    { sent: following === false ? "not_following" : "lookup_error", failed: "retry_error", lookupError },
  );
}
