import { env, instagramHandle } from "./config";
import type { Rule, Session, Settings } from "./types";

type Property = {
  title?: { plain_text: string }[];
  rich_text?: { plain_text: string }[];
  url?: string | null;
  checkbox?: boolean;
  select?: { name: string } | null;
};

type Page = { id: string; properties: Record<string, Property> };
type Filter = Record<string, unknown>;

export class NotionError extends Error {
  constructor(status: number) {
    super(`Notion HTTP ${status}`);
  }
}

async function request<T>(path: string, method: "GET" | "POST" | "PATCH", body?: unknown): Promise<T> {
  const response = await fetch(`https://api.notion.com/v1/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${env("INSTAGRAM_DM_NOTION_TOKEN")}`,
      "Notion-Version": "2025-09-03",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(3500),
  });
  if (!response.ok) throw new NotionError(response.status);
  return response.json() as Promise<T>;
}

async function query(source: string, filter?: Filter) {
  const rows: Page[] = [];
  let cursor: string | undefined;
  do {
    const data = await request<{ results: Page[]; next_cursor: string | null }>(
      `data_sources/${encodeURIComponent(source)}/query`, "POST",
      { filter, page_size: 100, start_cursor: cursor },
    );
    rows.push(...data.results);
    cursor = data.next_cursor ?? undefined;
  } while (cursor);
  return rows;
}

function field(page: Page, key: string) {
  const value = page.properties[key];
  if (value?.select) return value.select.name.trim();
  return (value?.title ?? value?.rich_text ?? []).map(({ plain_text }) => plain_text).join("").trim();
}

export function instagramPostKey(value: string) {
  const url = URL.parse(value);
  if (url?.protocol !== "https:" || url.username || url.password ||
    !["instagram.com", "www.instagram.com", "m.instagram.com"].includes(url.hostname)) return;
  return /^\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)\/?$/.exec(url.pathname)?.[1];
}

function readRule(page: Page): Rule {
  const initial = field(page, "첫 DM");
  const success = field(page, "성공 DM");
  const title = field(page, "링크 버튼");
  const url = URL.parse(page.properties["성공 링크"]?.url ?? "");
  if (!within(initial, 1000) || !within(success, 640) || !within(title, 20) ||
    !url || url.protocol !== "https:" || url.username || url.password) {
    throw new Error("활성 자동 DM 규칙 설정을 확인해 주세요");
  }
  return {
    id: page.id, title: field(page, "이름"), initial_text: initial, success_text: success,
    link_title: title, link_url: url.toString(),
  };
}

function within(value: string, max: number) {
  return value.length > 0 && [...value].length <= max;
}

const selectable = {
  initial_sending: "첫 DM 준비",
  awaiting_check: "팔로우 확인 대기",
  checking: "팔로우 확인 대기",
  retry_sending: "팔로우 확인 대기",
  success_sending: "팔로우 확인 대기",
  not_following: "미팔로우 · 재확인 대기",
  lookup_error: "조회 오류 · 재확인 대기",
  completed: "링크 버튼 발송 완료",
  initial_error: "발송 확인 필요",
  retry_error: "발송 확인 필요",
  success_error: "발송 확인 필요",
};

function historyProperties(session: Session) {
  return {
    "상태": { select: { name: selectable[session.state] } },
    "처리 시각": { date: { start: session.updated_at } },
    "오류": { rich_text: session.last_error ? [text(session.last_error)] : [] },
  };
}

function text(content: string) { return { type: "text", text: { content } }; }

export const notion = {
  async getRule(handle: string, permalink: () => Promise<string>): Promise<Rule | undefined> {
    const source = env("INSTAGRAM_DM_NOTION_RULES_ID");
    const rows = await query(source, { and: [
      { property: "유형", select: { equals: "게시물" } },
      { property: "활성", checkbox: { equals: true } },
    ] });
    const candidates = rows.filter((page) => instagramHandle(field(page, "게시 계정")) === instagramHandle(handle));
    if (!candidates.length) return;
    const key = instagramPostKey(await permalink());
    if (!key) return;
    const matches = candidates.filter((page) => instagramPostKey(page.properties["게시물 링크"]?.url ?? "") === key);
    if (matches.length > 1) throw new Error("같은 게시물에 활성 자동 DM 규칙이 여러 개 있습니다");
    if (matches[0]) return readRule(matches[0]);
  },
  async getSettings(): Promise<Settings> {
    const rows = await query(env("INSTAGRAM_DM_NOTION_RULES_ID"), { property: "유형", select: { equals: "공통 설정" } });
    if (rows.length !== 1) throw new Error("공통 팔로우 설정 행을 1개 유지해 주세요");
    const check_title = field(rows[0], "팔로우 확인 버튼");
    const failure_text = field(rows[0], "미팔로우 안내");
    if (!within(check_title, 20) || !within(failure_text, 1000)) throw new Error("공통 팔로우 문구를 확인해 주세요");
    return { check_title, failure_text };
  },
  async createHistory(session: Session, rule: Rule): Promise<string> {
    const page = await request<{ id: string }>("pages", "POST", {
      parent: { type: "data_source_id", data_source_id: env("INSTAGRAM_DM_NOTION_HISTORY_ID") },
      properties: {
        "이름": { title: [text(`${rule.title || "자동 DM"} · ${session.id.slice(0, 8)}`.slice(0, 180))] },
        "자동 DM 규칙": { relation: [{ id: rule.id }] },
        ...historyProperties(session),
      },
    });
    return page.id;
  },
  async updateHistory(session: Session) {
    if (session.history_id) {
      await request(`pages/${encodeURIComponent(session.history_id)}`, "PATCH", { properties: historyProperties(session) });
    }
  },
};


type AccountOption = { id: string; name: string; color: string };

export async function syncNotionAccountOptions(handles: string[]) {
  const source = env("INSTAGRAM_DM_NOTION_RULES_ID");
  const desired = [...new Set(handles.map((handle) => `@${instagramHandle(handle)}`))];
  if (!desired.length) throw new Error("Meta에서 연결 계정을 확인하지 못했습니다");
  const path = `data_sources/${encodeURIComponent(source)}`;
  const schema = await request<{ properties: Record<string, { select?: { options: AccountOption[] } }> }>(path, "GET");
  const options = schema.properties["게시 계정"]?.select?.options;
  if (!options) throw new Error("노션 게시 계정 속성이 선택형이어야 합니다");

  const current = new Map(options.map((option) => [option.name, option]));
  const removed = options.filter(({ name }) => !desired.includes(name));
  if (removed.length) {
    const entries = await query(source, { property: "게시 계정", select: { is_not_empty: true } });
    const selected = new Set(entries.map((entry) => field(entry, "게시 계정")));
    const used = removed.filter(({ name }) => selected.has(name)).map(({ name }) => name);
    if (used.length) throw new Error(`연결이 해제된 계정을 선택한 노션 규칙을 먼저 확인해 주세요: ${used.join(", ")}`);
  }
  if (options.length === desired.length && desired.every((name) => current.has(name))) return { changed: false, desired };
  const next = [
    ...options.filter(({ name }) => desired.includes(name)),
    ...desired.filter((name) => !current.has(name)).map((name) => ({ name, color: "default" })),
  ];
  await request(path, "PATCH", { properties: { "게시 계정": { select: { options: next } } } });
  return { changed: true, desired };
}
