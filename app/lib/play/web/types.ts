/* UI 플레이그라운드 데이터 타입.
   한 편(episode)이 페이지 하나이고, 요소(item) 하나가 명칭 · 프롬프트 · 라이브러리를 함께 갖는다. */

export type PlayLib = {
  name: string;
  /** 이 요소에서 쓰는 기능 */
  use: string;
  url: string;
};

export type PlayItem = {
  /** 분석 이벤트와 스킬 문서에서 쓰는 식별자. 바꾸지 않는다. */
  id: string;
  /** 풀어쓴 국문 이름 */
  name: string;
  /** 실제 통용되는 컴포넌트 · 엘리먼트 · CSS 이름. 국문(영문) 표기, 괄호 안은 terms[0].en 과 같다. */
  tag: string;
  /** 어디에 쓰면 좋은지 한두 문장 */
  summary: string;
  /** 무대 아래 체험 안내 */
  hint: string;
  /** 검색하거나 지시할 때 쓰는 이름. 첫 값이 대표 명칭이다. */
  terms: { en: string; ko: string }[];
  prompt: string;
  /** 이 화면의 예시를 만든 방법 */
  made: string;
  libs: PlayLib[];
  /** 이유와 예외 */
  tips: string[];
};

export type PlayRuler = {
  label: string;
  /** 왼쪽 끝에서 오른쪽 끝까지 */
  from: number;
  to: number;
  step: number;
  answer: number;
  /** 정답으로 치는 오차 */
  tolerance: number;
  /** 숫자 뒤에 붙는 단위 */
  unit?: string;
  /** 정답에서 몇 칸까지 near 로 볼지 (기본 1) */
  nearSteps?: number;
  /** 값에 따라 말풍선에 나오는 말 */
  say: { answer: string; near: string; weak: string; strong: string };
};

/** 숫자 대신 방식 두세 가지를 견주는 조절. 값은 고른 순서(0부터)다. */
export type PlayChoice = {
  label: string;
  /** 처음 열었을 때 고른 순서 */
  start: number;
  /** note: 그 방식이 맞을 때 옆에 강조해 보이는 값 */
  options: { name: string; say: string; note?: string }[];
};

export type PlayEpisode = {
  slug: string;
  topic: string;
  /** 화면 h1 */
  heading: string;
  lead: string;
  seo: { title: string; description: string };
  ogTitle: string;
  /** 첫 요소에 붙는 조절. 편마다 하나만 쓴다. */
  ruler?: PlayRuler;
  choice?: PlayChoice;
  items: PlayItem[];
  /** 화면 아래 설명 */
  notes: { heading: string; body: string[] }[];
  faq: { question: string; answer: string }[];
  sources: { label: string; url: string }[];
  /** example: 스킬을 넣은 뒤 AI에게 할 말의 예 */
  skill: { name: string; description: string; example: string };
};

/** 아직 열지 않은 편까지 포함한 목록 항목 */
export type PlayEntry = { slug: string; topic: string; teaser: string };
