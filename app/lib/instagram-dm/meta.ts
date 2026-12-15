import { env } from "./config";

export class MetaError extends Error {
  constructor(public readonly status: number, public readonly code?: number, public readonly subcode?: number) {
    super(`Meta HTTP ${status}${code === undefined ? "" : ` · 코드 ${code}`}${subcode === undefined ? "" : `/${subcode}`}`);
  }
}

async function graph<T>(path: string, params: Record<string, string>, body?: unknown): Promise<T> {
  const version = env("INSTAGRAM_DM_GRAPH_VERSION");
  if (!/^v\d+\.0$/.test(version)) throw new Error("Invalid INSTAGRAM_DM_GRAPH_VERSION");
  const mode = process.env.INSTAGRAM_DM_LOGIN ?? "unified";
  if (mode !== "unified" && mode !== "instagram") throw new Error("Invalid INSTAGRAM_DM_LOGIN");
  const host = mode === "unified" ? "https://graph.facebook.com" : "https://graph.instagram.com";
  const url = new URL(`/${version}/${path}`, host);
  url.search = new URLSearchParams(params).toString();
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${env("INSTAGRAM_DM_ACCESS_TOKEN")}`,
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

export const meta = {
  async permalink(media: string) {
    const data = await graph<{ permalink?: string }>(media, { fields: "permalink" });
    if (typeof data.permalink !== "string") throw new Error("Meta did not return the post permalink");
    return data.permalink;
  },
  async follows(sender: string) {
    const result = await graph<{ is_user_follow_business?: boolean }>(sender, { fields: "is_user_follow_business" });
    if (typeof result.is_user_follow_business !== "boolean") throw new Error("Meta did not return follow status");
    return result.is_user_follow_business;
  },
  async send(account: string, body: unknown) {
    const data = await graph<{ message_id?: string }>(`${account}/messages`, {}, body);
    if (!data.message_id) throw new Error("Meta did not confirm message delivery");
  },
};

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
