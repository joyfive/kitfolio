import { accountId, env, instagramHandle, isInstagramId } from "./config";

export class MetaError extends Error {
  constructor(public readonly status: number, public readonly code?: number, public readonly subcode?: number) {
    super(`Meta HTTP ${status}${code === undefined ? "" : ` · 코드 ${code}`}${subcode === undefined ? "" : `/${subcode}`}`);
  }
}

function loginMode() {
  const mode = process.env.INSTAGRAM_DM_LOGIN ?? "unified";
  if (mode !== "unified" && mode !== "instagram") throw new Error("Invalid INSTAGRAM_DM_LOGIN");
  return mode;
}

async function graph<T>(token: string, path: string, params: Record<string, string>, body?: unknown): Promise<T> {
  const version = env("INSTAGRAM_DM_GRAPH_VERSION");
  if (!/^v\d+\.0$/.test(version)) throw new Error("Invalid INSTAGRAM_DM_GRAPH_VERSION");
  const host = loginMode() === "unified" ? "https://graph.facebook.com" : "https://graph.instagram.com";
  const url = new URL(`/${version}/${path}`, host);
  url.search = new URLSearchParams(params).toString();
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(4500),
  });
  const data = await response.json();
  if (!response.ok || data.error) {
    throw new MetaError(response.status, data.error?.code, data.error?.error_subcode);
  }
  return data as T;
}

export function metaClient(token: string) {
  return {
    async permalink(media: string) {
      const data = await graph<{ permalink?: string }>(token, media, { fields: "permalink" });
      if (typeof data.permalink !== "string") throw new Error("Meta did not return the post permalink");
      return data.permalink;
    },
    async follows(sender: string) {
      const result = await graph<{ is_user_follow_business?: boolean }>(token, sender, { fields: "is_user_follow_business" });
      if (typeof result.is_user_follow_business !== "boolean") throw new Error("Meta did not return follow status");
      return result.is_user_follow_business;
    },
    async send(account: string, body: unknown) {
      const data = await graph<{ message_id?: string }>(token, `${account}/messages`, {}, body);
      if (!data.message_id) throw new Error("Meta did not confirm message delivery");
    },
  };
}

export type MetaClient = ReturnType<typeof metaClient>;
export type ManagedAccount = { id: string; handle: string; token: string };

async function accountsFor(token: string): Promise<ManagedAccount[]> {
  const accounts: ManagedAccount[] = [];
  const cursors = new Set<string>();
  let after: string | undefined;
  do {
    const result = await graph<{
      data: { id: string; username: string }[];
      paging?: { next?: string; cursors?: { after?: string } };
    }>(token, "me/assigned_instagram_accounts", { fields: "id,username", ...(after ? { after } : {}) });
    for (const account of result.data) {
      const handle = typeof account.username === "string" ? instagramHandle(account.username) : "";
      if (!isInstagramId(account.id) || !/^[a-z0-9._]{1,30}$/.test(handle)) {
        throw new Error("Invalid Instagram account returned by Meta");
      }
      accounts.push({ id: account.id, handle, token });
    }
    after = result.paging?.next ? result.paging.cursors?.after : undefined;
    if (result.paging?.next && (!after || cursors.has(after))) throw new Error("Invalid Meta account pagination");
    if (after) cursors.add(after);
  } while (after);
  return accounts;
}

let cached: { until: number; accounts: Promise<ManagedAccount[]> } | undefined;

export function managedAccounts(): Promise<ManagedAccount[]> {
  if (cached && cached.until > Date.now()) return cached.accounts;
  const accounts = loadAccounts().catch((error: unknown) => {
    if (cached?.accounts === accounts) cached = undefined;
    throw error;
  });
  cached = { until: Date.now() + 60_000, accounts };
  return accounts;
}

async function loadAccounts(): Promise<ManagedAccount[]> {
  if (loginMode() === "instagram") {
    return [{
      id: accountId(), handle: instagramHandle(env("INSTAGRAM_DM_ACCOUNT_HANDLE")),
      token: env("INSTAGRAM_DM_ACCESS_TOKEN"),
    }];
  }

  const names = (process.env.INSTAGRAM_DM_ACCESS_TOKEN_ENVS ?? "INSTAGRAM_DM_ACCESS_TOKEN")
    .split(",").map((name) => name.trim());
  if (names.some((name) => !/^INSTAGRAM_DM_ACCESS_TOKEN(?:_[A-Z0-9_]+)?$/.test(name))) {
    throw new Error("Invalid INSTAGRAM_DM_ACCESS_TOKEN_ENVS");
  }
  const tokens = [...new Set(names.map(env))];
  const lists = await Promise.all(tokens.map(accountsFor));
  const accounts = new Map<string, ManagedAccount>();
  for (const account of lists.flat()) {
    const existing = accounts.get(account.id);
    if (existing && existing.handle !== account.handle) throw new Error("Inconsistent Instagram account directory");
    if (!existing) accounts.set(account.id, account);
  }
  return [...accounts.values()];
}

export function checkMessage(text: string, title: string, media: string, token: string) {
  return {
    text,
    quick_replies: [{ content_type: "text", title, payload: `kitfolio_follow:${media}:${token}` }],
  };
}

export function linkMessage(text: string, title: string, url: string) {
  return {
    attachment: {
      type: "template",
      payload: { template_type: "button", text, buttons: [{ type: "web_url", title, url }] },
    },
  };
}
