import { isInstagramId } from "./config";

export type Event =
  | { type: "comment"; sender: string; username?: string; media: string; comment: string }
  | { type: "check"; sender: string; media: string; token: string; timestamp: number };

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export function instagramEvents(payload: unknown, account: string): Event[] {
  const body = object(payload);
  if (body.object !== "instagram") return [];

  const events: Event[] = [];
  for (const raw of list(body.entry)) {
    const entry = object(raw);
    if (entry.id !== account) continue;

    for (const rawChange of list(entry.changes)) {
      const change = object(rawChange);
      if (change.field !== "comments") continue;
      const value = object(change.value);
      const sender = object(value.from);
      const media = object(value.media);
      if (!isInstagramId(sender.id) || sender.id === account || !isInstagramId(value.id) || !isInstagramId(media.id)) {
        continue;
      }
      events.push({
        type: "comment",
        sender: sender.id,
        username: typeof sender.username === "string" ? sender.username : undefined,
        media: media.id,
        comment: value.id,
      });
    }

    for (const rawMessage of list(entry.messaging)) {
      const message = object(rawMessage);
      const sender = object(message.sender).id;
      if (!isInstagramId(sender) || sender === account || object(message.recipient).id !== account) continue;
      const content = object(message.message);
      if (content.is_echo || content.is_self || !Number.isSafeInteger(message.timestamp)) continue;
      const payload = object(content.quick_reply).payload;
      const check = typeof payload === "string"
        ? /^kitfolio_follow:(\d{1,32}):([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})$/.exec(payload)
        : undefined;
      if (check) events.push({ type: "check", sender, media: check[1], token: check[2], timestamp: Number(message.timestamp) });
    }
  }
  return events;
}
