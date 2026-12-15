import { createHash, randomUUID } from "node:crypto";
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import type { NewSession, Session, SessionPatch } from "./types";

const options = { access: "private", addRandomSuffix: false, contentType: "application/json" } as const;

function path(account: string, media: string, sender: string) {
  const hash = createHash("sha256").update(`${account}:${media}:${sender}`).digest("hex");
  return `instagram-dm/sessions/${hash}.json`;
}

async function read(pathname: string): Promise<Session | undefined> {
  const result = await get(pathname, { access: "private", useCache: false, abortSignal: AbortSignal.timeout(3000) });
  if (result?.statusCode !== 200) return;
  const data = await new Response(result.stream).json() as Omit<Session, "etag">;
  return { ...data, etag: result.blob.etag };
}

export const store = {
  async beginComment(fields: NewSession): Promise<Session | undefined> {
    const now = new Date().toISOString();
    const record = {
      ...fields, id: randomUUID(), button_token: randomUUID(), state: "initial_sending" as const,
      last_error: null, created_at: now, updated_at: now,
    };
    const pathname = path(fields.account_id, fields.media_id, fields.sender_id);
    try {
      const blob = await put(pathname, JSON.stringify(record), { ...options, abortSignal: AbortSignal.timeout(3000) });
      return { ...record, etag: blob.etag };
    } catch (error) {
      const existing = await read(pathname);
      if (existing) return existing.id === record.id ? existing : undefined;
      throw error;
    }
  },
  async findSession(account: string, media: string, sender: string, token: string): Promise<Session | undefined> {
    const session = await read(path(account, media, sender));
    if (!session || session.button_token !== token || !session.history_id ||
      Date.parse(session.created_at) < Date.now() - 7 * 24 * 3600_000 ||
      !["initial_sending", "awaiting_check", "not_following", "lookup_error", "retry_sending", "initial_error", "retry_error"].includes(session.state)) {
      return;
    }
    return session;
  },
  async transition(session: Session, patch: SessionPatch): Promise<Session | undefined> {
    const { etag, ...record } = session;
    const next = { ...record, ...patch, updated_at: new Date().toISOString() };
    try {
      const blob = await put(path(session.account_id, session.media_id, session.sender_id), JSON.stringify(next), {
        ...options, allowOverwrite: true, ifMatch: etag, abortSignal: AbortSignal.timeout(3000),
      });
      return { ...next, etag: blob.etag };
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) return;
      throw error;
    }
  },
};
