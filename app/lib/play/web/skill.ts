/* 화면(클라이언트)에서도 쓰는 부분. 도구 레지스트리(content.ts)를 함께 받지 않도록 여기에 import 하지 않는다. */
import { installCommand } from "../install";
import type { PlayEpisode, PlayItem } from "./types";

export const PLAY_WEB_PATH = "/play/web";
export const episodePath = (slug: string) => `${PLAY_WEB_PATH}/${slug}`;

/** 복사하는 프롬프트. AI가 바로 알아듣도록 통용되는 요소명을 첫 줄에 적는다. */
export const promptText = (it: PlayItem) => `요소: ${it.terms[0].en} (${it.name})\n${it.prompt}`;

/** 스킬 받기로 내려받는 SKILL.md. 화면의 프롬프트와 같은 데이터에서 만든다. */
export function buildSkill(ep: PlayEpisode, siteUrl: string): string {
  const lines = [
    "---",
    `name: ${ep.skill.name}`,
    `description: ${ep.skill.description}`,
    "---",
    "",
    `# ${ep.heading}`,
    "",
    "## 먼저 지킬 것",
    "",
    "- 프로젝트가 이미 쓰는 기술과 디자인 토큰을 먼저 확인하고 그대로 따른다. 새 라이브러리는 꼭 필요할 때만 넣고 먼저 묻는다.",
    "- 사용자가 고른 요소 하나만 적용한다. 고르지 않았다면 상황에 맞는 요소 하나를 추천하고 이유를 한 문장으로 말한다.",
    "- 크기와 위치는 transform, 나타남은 opacity 로 움직여 주변 배치를 밀지 않는다.",
    "- prefers-reduced-motion 이면 크기 변화와 이동, 흔들림을 빼고 색과 글자로 알린다.",
    "- 키보드 초점, 스크린리더 안내, 44px 이상의 터치 영역을 유지한다.",
    "",
  ];
  ep.items.forEach((it, i) => {
    lines.push(
      `## ${i + 1}. ${it.terms[0].en} (${it.name})`,
      "",
      `다른 이름: ${it.terms.slice(1).map((t) => t.en).join(", ")}`,
      "",
      it.summary,
      "",
      `지시: ${it.prompt}`,
      "",
      ...it.tips.map((t) => `- ${t}`),
      `- 라이브러리를 쓴다면: ${it.libs.map((l) => { const c = installCommand(l); return `${l.name} (${l.use}${c ? `, ${c}` : ""})`; }).join(", ")}`,
      "",
    );
  });
  lines.push(`직접 만져 보기: ${siteUrl}${episodePath(ep.slug)}`, "");
  return lines.join("\n");
}
