# Toolbox 프로젝트

## 목적
프론트 단독으로 동작하는 웹 도구를 다수 제작해 광고 수익 파이프라인 구축.
SEO 최적화된 단일 도메인 + 서브패스 구조로 운영.

---

## AI 작업 지침 (Skills & Context Docs)

이 문서가 제품 방향의 단일 출처(SoT)다. 작업 유형에 따라 아래 스킬·문서를 함께 사용한다.

**문서 원본 관계**: 규칙의 원본은 이 `CLAUDE.md` 다. `docs/ai/PROJECT_CONTEXT.md` 는 영문 요약본, `.claude/skills/*/SKILL.md` 는 작업별 실행 절차다.
별도 에이전트 문서(`AGENTS.md` 등)는 두지 않는다. 규칙을 바꾸면 이 파일을 먼저 고치고, 같은 변경에서 영문 요약과 관련 스킬을 맞춘다.

**호출 가능한 Skill** (`.claude/skills/`): 작업 시 `/skill-name` 으로 호출
- `/build-tool`: 신규 도구/페이지 end-to-end 구현 런북 (레지스트리·컴포넌트·라우트·OG·허브 카드·한/영 가이드·FAQ·SEO). "새로운 기능/페이지 추가" 요청 시 사용
- `/tool-guide`: 도구 사용 가이드 도해(목업 + 번호 마커 + 번호별 설명) 작성·갱신. 신규 도구는 `/build-tool` 이 호출하고, **기존 도구의 화면을 바꿀 때도 반드시 사용**
- `/new-tool`: 신규 도구 추가 체크리스트 + 필수 구조 (5개 평가 기준은 하드 게이트)
- `/product-review`: 제품 방향·스코프 리뷰 (feature creep 방지)
- `/branding`: 브랜딩·톤 가드레일
- `/seo`: 도구 페이지 SEO 리뷰 체크리스트
- `/aeo`: 화면의 실제 답변과 구조화 데이터 검토

**참고 컨텍스트 문서** (`docs/ai/`)
- `PROJECT_CONTEXT.md`: 영문 요약 컨텍스트 (이 파일의 영문판)
- `MONETIZATION.md`: 수익화 전략
- `TOOL_SELECTION.md`: 도구 아이디어 25점 평가표
- `CONTENT_POLICY.md`: 콘텐츠 운영 원칙

---

## 제품 방향 & 아키텍처 (2026-06-12 확정)

> 아래 방향이 기존 "개발자 도구 사이트" 컨셉을 대체한다. 다른 섹션과 충돌 시 이 섹션이 우선.

### Overview
**Kitfolio는 개발자 도구 사이트가 아니다.**
초기에 추가된 Character Counter, CSS Gradient Generator, Slack Timestamp Converter 등은
브랜드 방향 확정 전 MVP 단계에서 생성된 초기 도구들이다.

### 브랜드 포지셔닝 (2026-10-24 개정)
| 항목 | 내용 |
|---|---|
| 제품 정의 | 계산·변환·생성·점검에 필요한 작은 웹 도구 모음 · *Small web tools to calculate, convert, create and check* |
| 핵심 사용자 | 프로그램을 설치하거나 복잡한 작업을 시작하지 않고, 필요한 결과를 바로 얻으려는 사람 |
| 제공 가치 | 찾기 쉽고, 사용이 짧고, 결과를 바로 활용할 수 있음 |
| 브랜드 메시지 | **필요한 도구를 찾아, 하던 일을 계속하세요.** · *Find the tool. Get back to work.* |

전부 브라우저에서 실행: **No login / No installation / No server-side processing.**

### 타겟 유저 → 직군 타깃 폐기 (2026-10-24)
서비스 전체 타깃을 직군 목록으로 정의하지 않는다. PM·디자이너·직장인 등은 **개별 도구의 사용 사례**
(`content.aeo.who` · FAQ)에서만 다룬다. 레지스트리의 `targets` 필드와 허브 직군 필터는 삭제했다.

### 분류: 주제 카테고리(1단) + 작업 태그(2단) (2026-10-24)
사용자는 직업이 아니라 **지금 해결할 작업**으로 도구를 찾는다. 분류는 해결하는 문제 기준이며,
직군·화면 테마(Clean·IDE·Canvas)는 탐색 화면에 노출하지 않는다.

- **주제 카테고리 8개 (도구당 정확히 1개)**: 문서·이미지 · QR 코드 · 날짜·시간 · 근무·휴가 · 급여·세금 ·
  광고·성과 · 코드·웹 제작 · 웹 접근성
- **작업 태그 7종 (대표 1 + 보조 최대 2)**: 계산 · 변환 · 생성 · 편집 · 검사 · 분석 · 읽기.
  허브에서는 주제와 작업을 두 줄로 보여 주며, 선택한 주제에서 가능한 작업만 탭으로 노출한다.
- 1단은 주제별 둥근 칩, 2단은 작업별 밑줄 탭. 좌우 방향키, Home, End로 탭을 이동한다.
- **검색어(`searchTerms`)**: "계약서 합치기"처럼 작업으로 찾는 말. 허브 검색 전용, 화면 미노출. 검색은 단어 단위 일치.
- **적용 범위(`scope`)**: 한국 기준·2026년 적용·WCAG 2.2 같은 정보는 탐색 태그가 아니라 도구 상세 eyebrow 에 표시.
- 허브 필터 상태는 쿼리스트링 `/?cat=&action=` (경로 카테고리 URL 금지 원칙 유지). 도구 상세 eyebrow 의 카테고리는 이 링크로 허브에 돌아간다.
- **도구명 병기**: KO 화면은 국문명 메인·영문 보조, EN 화면은 영문명 메인·국문 보조. 카드·관련 도구·상세 h1 공통 (`toolNames()`).
- 화면 템플릿(layout)은 분류와 무관하다. 같은 카테고리 안에서도 작업에 맞는 레이아웃을 고른다.
- 단일 출처: `CATEGORIES` · `ACTIONS` (`app/lib/content.ts`), 검사 `validateTaxonomy()` (`npm test`).
  배치 근거·35종 배치표: `docs/plans/taxonomy-recategorization.md`. 신규 도구 분류 절차: `/build-tool` Step 0.5.

### 사이트 아키텍처
- **URL은 플랫 구조 유지. 카테고리 기반 URL 도입 금지.** 모든 도구는 1뎁스 라우트.
  예: `/character-counter` `/slack-timestamp-converter` `/flex-work-calculator`
  `/meeting-cost-calculator` `/prd-generator` `/resume-bullet-generator`
- **홈페이지는 SEO 랜딩이 아니다.** 홈 = Tool Directory · Discovery Hub · 검색 진입점
  (검색 / 브라우즈 / 필터 / 디스커버리). **실제 SEO 랜딩은 각 도구 페이지.**

### SEO 전략
- 각 도구 페이지가 구체적인 검색 의도 1개를 타겟. 사용자는 "Kitfolio"를 검색하지 않는다.
  "Character Counter", "Flex Work Calculator", "Resume Bullet Generator"를 검색한다.
- **도구 페이지 필수 구성**: ① Tool Title ② Tool Description ③ 동작하는 도구 UI
  ④ 사용 가이드와 예시 ⑤ FAQ ⑥ 배경 설명 ⑦ Related Tools ⑧ 구조화·OG 메타데이터
- 도구 자체가 본질적 가치. SEO 콘텐츠는 발견성(discoverability) 보조.

### 도구 = 페이지 단위 (2026-10-24 확정)

**도구 하나 = 독립 URL 페이지 하나**(`/<slug>` + `/en/<slug>`) = 레지스트리 항목 하나.
레지스트리에 `ready: true` 로 넣으면 아래가 전부 **자동**으로 따라온다. 손으로 추가할 곳은 없다.

| 자동 노출 | 출처 |
|---|---|
| 허브 카드 · 검색 · 분류 칩 | `publishedTools()` → `Hub.tsx` |
| sitemap (KO·EN + alternates) | `publishedTools()` → `sitemap.ts` |
| 허브 ItemList JSON-LD | `publishedTools()` → `hubJsonLd()` |
| title·description·canonical·hreflang·OG 메타 | `buildToolMetadata()` (페이지 래퍼) |
| WebApplication + BreadcrumbList + FAQPage(화면에 표시하는 FAQ) JSON-LD | `toolJsonLd()` (페이지 래퍼) |
| 상세 상단 정의 문장 (`aeo.what` 첫 문장, JSON-LD description 과 같은 출처) | `toolDefinition()` → `PageHead` |
| OG 이미지 · Related Tools · 상세 분류 링크 | `toolOgImage()` · `RelatedTools` · `PageHead` |

- 페이지 안의 `?mode=` 탭(PDF·CSS 단위·부가세·연차·프리랜서 등)은 **별도 도구가 아니다.** 카드·sitemap 항목을 만들지 않는다.
- 레지스트리 순서 = 카테고리 순서 = 허브 카드·문서 표 순서. 새 도구는 같은 카테고리 묶음 끝에 넣는다.
- `npm test` 의 `routes.test.ts` 가 연결을 검사한다: 레지스트리에 없는 도구 페이지, 페이지 없는 공개 도구,
  KO/EN 페이지·OG 이미지 누락, 다른 slug·언어로 연결된 래퍼, PageHead·Faq·RelatedTools 누락,
  sitemap·ItemList 누락, 카테고리 순서 위반.

### 색인 정책: `ready` 와 `indexable` 분리 (2026-08-18 확정 · 2026-10-24 개정)

> AdSense "가치가 별로 없는 콘텐츠(Low-value content)" 반려 대응.
> **기능 공개 여부와 품질 게이트 통과 여부는 별개다.**

| 필드 | 의미 | 영향 |
|---|---|---|
| `ready` | 사용자가 도구를 실제로 쓸 수 있는가 | 허브 카드·검색·필터·Related Tools · **sitemap · 허브 ItemList JSON-LD** |
| `indexable` | 독립 검색 랜딩 페이지로 낼 품질이 확보됐는가 | 콘텐츠 품질 게이트 대상 · AdUnit 광고 렌더 가드 |

- 2026-10-24부터 sitemap·ItemList 는 **페이지 기준(`ready`)** 이다. `indexable=false` 도구도 sitemap 에 들어간다.
  robots noindex 는 2026-09 에 이미 전면 폐기했다. 기능 삭제·redirect·robots.txt 차단도 하지 않는다.
- **동일 컴포넌트·동일 구조·수식만 다른 파생 페이지는 계열별 대표 1개만 색인한다.**
  (2026-09 URL 통합으로 계열마다 한 페이지 `?mode=` 가 됐다: CSS 단위 → `css-unit-converter` / 광고 지표 → `ad-metrics-calculator` / PDF → `pdf-tools`)
- 현재 ready 39종 중 28종이 **indexable** (URL 통합으로 파생 페이지가 사라졌고, 남은 도구는
  모두 품질 게이트를 통과한 고유 콘텐츠를 갖췄다). 새 도구는 게이트를 통과할 때까지
  `indexable: false` 로 추가한다. 2026-10-01 추가한 프리랜서 3.3% 계산기는 게이트 구조를
  갖췄지만 배포 후 노출을 보고 승격하기 위해 `indexable: false` 로 두었다.
  2026-10-02 추가한 연차 계산기도 같은 이유로 `indexable: false` 다 (게이트 구조는 통과).
  2026-10-20 추가한 KST UTC 변환기도 같은 이유로 `indexable: false` 다 (게이트 구조는 통과).
  같은 날 추가한 슬랙 메시지 빌더도 같은 이유로 `indexable: false` 다 (게이트 구조는 통과).
  2026-10-22 추가한 실업급여 계산기는 게이트 구조를 통과했지만 법령 원문 대조 전이라 `indexable: false` 다.
  같은 날 추가한 부가세 계산기는 법령 원문 대조와 게이트 구조를 통과했지만 배포 후 노출을 보고 승격하기 위해 `indexable: false` 다.
  같은 날 추가한 종합소득세 계산기도 게이트 구조는 통과했지만 경비율 고시·시행령 원문 대조(기획서 3.6) 전이라 `indexable: false` 다.
  2026-11-24 추가한 경력기술서 빌더·포트폴리오 빌더도 게이트 구조는 통과했지만 배포 후 노출을 보고 승격하기 위해 `indexable: false` 다.
  2026-12-13 추가한 한글 로마자 변환기도 게이트 구조는 통과했지만 배포 후 노출을 보고 승격하기 위해 `indexable: false` 다.
  2026-12-20 추가한 이미지 프롬프트 생성기도 같은 이유로 `indexable: false` 다 (게이트 구조는 통과).

#### 콘텐츠 품질 게이트 (하드 게이트)

`indexable=true` 는 AEO/FAQ만으로 얻을 수 없다. `validateIndexableTools()` 가
**언어별로** 아래 구조의 존재를 검사하며, 하나라도 없으면 색인 대상이 될 수 없다.

```
npm run validate:content      # 실패 시 slug + 누락 필드 출력, exit 1
```

- `seo.title` · `seo.description` · `content.description` · `howItWorks` · `aeo`
- `content.guide` 2섹션 이상 · `content.examples` 1개 이상 · `content.limitations` 2개 이상
- `faq` 3개 이상 · `relatedTools` 1개 이상 · `og`
- 글자 수가 아니라 **필수 콘텐츠 구조의 존재 여부**로 판정한다.
- **ko/en 양쪽이 모두 완성된 경우에만** 색인한다.

### AEO 전략
AI 검색 엔진은 페이지 구조와 명시적 설명을 소비한다. 각 도구 페이지는 다음 질문에 답해야 한다:
- What is this tool? / Who is it for? / How does it work? / Why would someone use it?
- 예: "What is a Slack Timestamp Converter?" → "A Slack Timestamp Converter converts Unix
  timestamps used by Slack into human-readable dates and times."
- 이 설명은 **본문 콘텐츠와 구조화 데이터 양쪽에** 보여야 한다.

### 콘텐츠 전략
- **핵심은 여전히 도구다. CMS·DB는 여전히 불필요.** 도구를 둘러싼 텍스트(SEO·AEO·메타데이터·도구 설명)는 발견성 보조용.
- **Single Source of Truth**: 도구 텍스트는 중앙 레지스트리에서 관리. 페이지에 카피 하드코딩 금지.
  (현재 구현: `app/lib/content.ts`)
- **다국어**: 모든 도구는 ko·en 양 언어 세트 필수 정의.

#### 블로그(아티클): 2026-08-06 추가된 편집 콘텐츠 레이어
> AdSense "가치가 별로 없는 콘텐츠(thin content)" 반려가 반복되어, 도구 페이지만으로는
> Google이 "발행자"로 인정하지 않는 문제를 해소하기 위해 **비정기 편집 아티클 레이어**를 도입.
- **여전히 CMS 없음.** 아티클은 `content/blog/<slug>.{ko,en}.md` 마크다운 파일로 작성하고,
  커밋·배포로 게시한다. 빌드 시 `marked`로 HTML 렌더(정적 생성 → 크롤 가능).
- 시스템: `app/lib/blog.ts`(파일 읽기·프론트매터 파싱·메타/JSON-LD), 라우트 `/blog`·`/blog/[slug]`(±`/en`),
  목록은 갤러리형(`BlogList`), 개별 글은 `BlogArticle`. 대표 이미지는 `public/blog/`, 프론트매터 `cover`.
- 작성 규칙 상세는 `content/blog/README.md`. 아티클은 **도구 설명이 아니라 그 자체로 읽히는 독립 글**이어야 한다
  (도구는 본문/관련도구 링크로 자연 연결).
- 이 레이어는 도구 중심 제품 정체성을 "도구 + 소량의 편집 콘텐츠" 하이브리드로 확장하되,
  콘텐츠 대량 생산이 목적이 아님(비정기 발행).

#### 업무 프롬프트 (`/prompts`): 2026-11-19 추가
> 계산기처럼 **일할 때 꺼내 쓰는 도구의 한 종류**로, 업무에 바로 붙여 쓰는 프롬프트를 제공한다.
- **AI 생성 기능 없음.** 운영자가 직접 쓴 마크다운(`content/prompts/<slug>.{ko,en}.md`)을 커밋·배포로 게시한다.
  발행은 비정기, **주 1~4회 목표**. 추천인·제휴 링크 금지. 작성 규칙은 `content/prompts/README.md`.
- 블로그와 별도 섹션이다 (`/prompts` · `/prompts/<slug>` · ±`/en`). 목록·상세 스타일은 블로그 클래스를 재사용한다.
- **썸네일은 이미지가 아니라 제목으로 자동 생성**: 목록 카드는 CSS 제목 썸네일(`PromptThumb`),
  공유 이미지는 `promptOgImage()` 가 제목으로 만든 1200×630 PNG.
- 상세에 **게재일**(`date`)·업데이트일(`updated`) 표시, 코드 블록마다 복사 버튼(`PromptCopyButtons`).
- **외부 서비스 메뉴 경로는 상수 단일 출처**: `app/lib/ui-paths.ts` 의 `UI_PATHS`. 본문은 `{{ui:<id>}}` 토큰으로만 쓴다.
  없는 id·언어는 빌드 실패. 글 하단에 쓰인 경로의 가장 오래된 `verifiedAt` 이 "확인일" 안내로 자동 표시된다.
- 언어별로 독립: 한쪽 언어만 있어도 된다. 글이 없는 언어는 헤더 메뉴·sitemap 에서 빠지고,
  목록 URL 은 `next.config.ts` 가 그 언어 허브로 307 리다이렉트한다 (정적 notFound 의 소프트 404 방지).
  `draft: true` 는 프로덕션 빌드에서 제외된다.
- 코드: `app/lib/prompts.ts` · `app/lib/ui-paths.ts` · `app/components/Prompt*.tsx` · 검사 `prompts.test.ts`.

#### 플레이그라운드 (`/play/web`): 2026-12-24 추가
> 화면 요소의 움직임을 직접 만져 보고 고른 뒤, 요소명 · 프롬프트 · 스킬 · 라이브러리 중 편한 방법으로 자기 프로젝트에 적용하는 도구. Kitfolio 도구 모음의 한 기능이다 (외부 채널은 여기로 보내기만 한다). 화면 이름은 **UI 플레이그라운드**.
- **외부 채널명 · 편 번호 · 영상 제목을 쓰지 않는다** (화면·메타데이터·OG·스킬 파일 모두, 2026-12-25 운영자 확정). 채널 프로필 마크도 넣지 않고 "버튼 마이크로인터랙션 12종"처럼 요소 이름으로만 소개한다.
- **편 하나 = 페이지 하나** (`/play/web/<slug>`), 편마다 요소 12종. 별도 프롬프트 상세 페이지는 만들지 않는다.
  요소 이름은 어디서나 풀어쓴 국문 이름과 실제 컴포넌트 · 엘리먼트 · CSS 이름(`tag`, 국문(영문) 표기. 예: 스켈레톤(skeleton))을 병기하고, 복사하는 프롬프트 첫 줄에도 넣는다 (`promptText()`).
  요소마다 **명칭(영문·국문 설명) · 프롬프트 복사 · 라이브러리 · 이유와 예외**를 한자리에 담고, 12종을 묶은 `SKILL.md` 를 내려받는다.
- **규칙 예외 두 가지**: ① 플랫 URL 원칙의 예외로 `/play/<주제>/<요소>` 을 쓴다 (도구가 아니므로 레지스트리·허브 카드에 넣지 않는다).
  ② 레이아웃 3종의 예외로 무대 + 요소 격자 + 정보 화면을 쓴다. PC 는 왼쪽 체험 · 오른쪽 선택과 정보, 모바일은 체험이 맨 위이고 하단 고정 바에 [프롬프트 복사][스킬 받기].
- **색은 Kitfolio 토큰만** 쓴다 (버튼 예시 포함). 예시의 크기·시간은 영상 값이라 px·ms 를 직접 쓴다.
  사진을 대신하는 삽화(`icons.tsx` 의 `Land`)만 영상과 같은 팔레트 밖 색을 쓴다.
- 국문 전용: EN 헤더에는 메뉴가 없고, 플레이그라운드에서 EN 토글은 `/en` 으로 간다. hreflang 은 `ko`·`x-default` 만.
- 움직임 라이브러리를 설치하지 않고 CSS · React · Pointer Events 로 만든다. `prefers-reduced-motion`, 키보드, 끌기 없는 조작(WCAG 2.5.7)을 예시마다 지킨다.
- 광고를 넣지 않는다. 계측은 `tool_run`(`action: copy_prompt | copy_skill | copy_name | copy_install`, `item`) · `tool_download`, `slug` 는 `play-web-<편>`.
- 데이터 단일 출처 `app/lib/play/web/<slug>.ts` → `EPISODES` 에 넣으면 목록·sitemap·메타데이터·JSON-LD·스킬이 따라온다. 아직 열지 않은 편은 `LINEUP` 에만 있고 링크 없이 "준비 중" 으로 보인다.
  화면 `app/components/play/`, 예시 `<Topic>Demos.tsx`(`Playground.tsx` 의 `DEMOS` 에 dynamic import 로 등록, 공용 훅은 `demo.ts`), 첫 화면 그림 `PlayHome.tsx` 의 `ART`, 검사 `play.test.ts`. 라이브러리 설치 명령은 `app/lib/play/install.ts`. 프롬프트의 숫자와 예시 CSS 의 값은 같은 변경에서 함께 고친다.

### 도구 레지스트리 구조 (권장 스키마)
각 도구는 레지스트리 항목 하나에 완결 정의:
```ts
{
  slug: "slack-timestamp-converter",
  layout: "ide",                       // 레이아웃 타입 (분류와 무관)
  category: "date-time",               // 주제 카테고리 1개 (허브 1단)
  actions: ["convert", "generate"],    // 작업 태그 1~3개, 첫 값이 대표 (허브 2단)
  searchTerms: { ko: [...], en: [...] }, // 작업으로 찾는 검색어 (화면 미노출)
  scope: { ko, en },                   // 적용 범위 (선택)
  ready: true,                         // 기능 공개
  indexable: false,                    // 검색 색인 (ready 와 별개)
  verifiedAt: "2026-08-18",            // 외부 기준 데이터에 의존하는 도구만
  seo:     { ko: { title, description, keywords }, en: {...} },
  content: {
    ko: {
      card, description, howItWorks, aeo,
      guide:       [{ heading, body: [...] }],   // 배경 설명 · 모든 도구
      examples:    [{ title, input, result, note }], // 입출력 실전 예시 · 모든 도구
      limitations: ["엣지케이스·제약"],             // indexable 필수
      sources:     [{ label, url }],             // 공식 출처 (외부 기준 의존 시)
    },
    en: {...},
  },
  faq:     { ko: [{ question, answer }], en: [...] },
  og:      { ko: { title, subtitle }, en: {...} },
}
```

- 기본 상세 구성은 `PageHead → 작업 영역 → ToolGuide → RelatedTools`. `ToolGuide`는 `ToolSupport`를 통해 사용 가이드 → FAQ → 배경 설명을 렌더한다. 각 도구의 한/영 사용 상황은 `app/lib/tool-guide-context.ts`에 등록한다.
- **사용 가이드 = 도해 (2026-11-27)**: 작업 영역 일부를 다시 그린 목업에 번호 마커(1~5)를 달고, 아래에 같은 번호로 설명한다 (`GuideFigure`).
  데이터는 `app/lib/guide-figures/` 카테고리별 파일의 `"<slug>": { ko, en }` 이고, 라벨은 컴포넌트 `DICT` 와 같게, 값은 실제 계산 결과로 쓴다.
  목업은 `aria-hidden` 그림이고 정보는 번호 설명 목록이 전부 담는다. 탭마다 화면이 다른 도구는 `"<slug>/<mode>"` + `FIGURE_VARIANTS` (현재 PDF 도구).
  `guide-figures.test.ts` 가 공개 도구 전부의 ko·en 도해, 마커 연속성, 설명 수, ko·en 구조 일치를 검사한다.
- **가이드 동기화 규칙 (하드 규칙)**: 도구 페이지를 만들거나 고칠 때 가이드 도해를 **같은 변경(커밋)에서** 함께 작성·수정한다. 절차는 `/tool-guide`.
  | 바뀐 것 | 가이드에서 할 일 |
  |---|---|
  | 신규 도구 | ko·en 도해 작성 (`/build-tool` Step 2.5) |
  | 라벨·탭·모드·버튼 문구 | 도해 부품과 설명 제목의 같은 문구 수정 |
  | 입력 추가·삭제·순서 변경 | 도해에 보일 부품과 마커 순서 재검토 |
  | 기본값·산식·요율·정책 | 도해의 모든 값을 엔진으로 다시 계산 (`examples[0]` 과 일치) |
  | 화면이 크게 다른 `?mode=` 탭 추가 | 탭 마커 설명에 추가. 작업 영역 자체가 다르면 `"<slug>/<mode>"` 변형 |
  테스트는 도해의 존재·구조만 검사하고 **라벨·값이 화면과 맞는지는 검사하지 못한다.** 그래서 이 규칙은 리뷰에서 지킨다:
  도구 컴포넌트·`DICT`·계산 엔진·정책 데이터를 바꾼 diff 에 해당 도해 변경이 없으면, 바꿀 필요가 없는 이유를 커밋 메시지에 적는다.
- `sources` 는 **기관·표준 1차 자료만.** 개인 블로그·타사 계산기 금지.
  `sources` 가 있으면 `verifiedAt` 도 필수 (품질 게이트가 검사).

### FAQ 정책
- **모든 도구 페이지에 FAQ 필수.** 목적: SEO · AEO · 롱테일 검색 유입 · AI 답변 노출.
- FAQ 콘텐츠는 중앙 레지스트리에서만 관리. **페이지 컴포넌트에 하드코딩 금지.**

### 메타데이터 철학
- 콘텐츠를 **아티클이 아니라 메타데이터로** 취급한다.
- 도구를 먼저 제공하고, 상세 콘텐츠는 사용과 결과 해석을 돕는다.
- 도구가 제품이고, 텍스트는 발견을 돕는다.

### 카피 기준 (2026-12-03 확정)

> 37종 전면 카피 수정에서 운영자가 확정한 기준. 상세·예시·상투어 목록은 `docs/plans/copy-rewrite-plan.md` 3절이 원본이다.

- **h1(`name`)은 사람들이 검색하는 말**로 쓴다(회사 언어 "최적화·리사이즈·포매터"보다 고객 언어 "사진 용량 줄이기·사진 크기 조절"). URL 슬러그는 바꾸지 않는다.
  한국 특화 도구의 EN 이름·title 은 `Korea ○○ Calculator` 로 시작한다. 이름을 바꾸면 정의 문장·OG 제목·OG alt·도해·이 표·README 를 같은 변경에서 고친다.
- **title**: `[주 검색어] | [이 도구만의 이유]` (브랜드는 `brandedTitle()` 이 붙인다). 이유의 우선순위: 도구 고유 기능 → 파일·금액이 기기 밖으로 나가지 않음 → 실제 기준 연도 → "가입 없이·무료"(칸이 남을 때만). EN 60자 안팎.
  KO 는 네이버 서치어드바이저 기준(2026-12-10): `<title>` 이 사이트 이름 포함 40자 이내. "제목 | Kitfolio" 가 40자를 넘으면 `brandedTitle()` 이 사이트 이름을 빼므로 레지스트리 제목 자체는 40자 이내. 블로그·프롬프트 글 제목도 같다.
  한 필드 안에서 같은 낱말(2자 이상)을 두 번 쓰지 않는다(반복 키워드는 네이버 불이익 사유). 바꾼 제목은 Search Console·서치어드바이저 리포트(1~3주)를 본 뒤에 다시 바꾼다.
- **description** 첫 문장에 주 검색어와 결과, 둘째 문장에 차별점. KO 80자 이내·1~2문장·낱말 반복 없음(네이버 기준, 허브·약관·블로그·프롬프트 포함). `content.description` 은 `seo.description` 과 같은 문장.
  검사: `seo-length.test.ts` (`npm test`). 글자 수는 눈으로 세지 않고 테스트로 센다.
- **정의 문장(`aeo.what`)**: 한 문장, 도구명으로 시작, "~하는 도구입니다". 첫 문장이 h1 아래에 그대로 보인다(KO 80자·EN 25단어 안팎). 둘째 문장은 JSON-LD 에만 쓰인다.
- **안심 문구**: 기술 용어("서버·브라우저에서 처리")가 아니라 사용자가 얻는 안심으로 쓰고, 불안해지는 순간인 파일 선택·민감한 첫 입력·카메라 버튼 바로 옆에 둔다.
  약속할 수 있는 것은 "입력한 내용·고른 파일이 이 기기 밖으로 나가지 않는다"까지다("아무 통신도 없다"로 읽히면 안 된다).
  공통 문구 `common.privacy` = "입력한 내용은 이 기기 밖으로 나가지 않습니다." 도구 전용 문구(`<prefix>.privacy`)는 입력 종류에 맞추고, "저장되지도 않습니다"는 코드에서 storage·`trackEvent` 를 확인한 뒤에만 붙인다.
  브라우저 저장 도구(웹접근성 체크리스트·빌더 2종)는 "이 브라우저에만 저장됩니다". 이미지 주소를 받는 도구는 그 주소에서 이미지를 직접 불러온다는 사실을 FAQ 에 적는다.
  FAQ 의 "서버로 전송되나요?"는 "어딘가에 저장되나요?"로 묻고, 방문 통계에 입력값이 담기지 않는다는 점을 함께 쓴다. `.privacy` 글자색은 AA(4.5:1) 이상(blue-gray-700).
- **문체**: 화면 안내·card 는 합니다체, 버튼·필드 라벨은 명사형. `howItWorks` 단계 수는 가이드 도해 마커 수와 같고 단계 제목은 도해 설명 제목과 같은 말.
- 수치·출처·검증일을 지어내지 않는다. 예시 숫자는 엔진으로 다시 계산하고, 외부 기준 문장은 1차 출처로 확인되면 `sources`·`verifiedAt` 을 달고 아니면 단정을 뺀다.

### OG 전략
- 모든 도구는 **자기만의 OG 메타데이터**를 가진다. 전 도구 공용 OG 타이틀 금지.
- OG는 레지스트리에서 생성. 향후 동적 OG 이미지 생성도 이 값을 소비.
- **OG 디자인 (2026-12-10, 토스 스타일 캐러셀 카드)**: 흰 배경 위 가운데 네이비 카드 한 장에 카테고리 칩(lemon 면) · 대표 작업 칩(glacier 면) · 제목 700 · 맨 아래 로고 + `OG_BADGE` 칩만 둔다.
  설명 문장(`og.subtitle`)은 이미지에 넣지 않는다(og:description 으로 따로 나간다). 양옆은 글자 없는 glacier-50 스켈레톤 카드, 카드 아래 캐러셀 점 4개 중 2번째 활성, 카드부터 점까지 한 묶음으로 세로 가운데. 허브는 히어로 h1 을 강조색(lemon)까지 그대로 쓴다.
  링크 카드에서 약 0.4배로 줄어 보이므로 사이트 값의 2.5배 안팎(카드 라운드 40)을 쓰고, 네이버·카카오 정사각형 크롭에 대비해 가운데 카드는 560px 로 630px 안에 둔다. 렌더러 `app/lib/og.tsx`.

### 디자인 시스템: 레이아웃 3종 (추가 금지)
| 타입 | 이름 | 패턴 | 예 |
|------|------|------|-----|
| **A** | Card | Input → Result | Character Counter, Flex Work Calculator, Meeting Cost Calculator, Salary Calculator |
| **B** | IDE | Input → Transform → Output | Slack Timestamp Converter, Prompt Formatter, Markdown Formatter, JSON Formatter |
| **C** | Full Width / Canvas | Controls → Live Visual Output | Gradient Generator, Banner Generator, OG Generator |

(현행 테마 명칭 매핑: Clean SaaS = A · IDE/Editor = B · Canvas = C)

### 신규 도구 평가 기준
1. 내가 직접 쓸 도구인가?  2. 반복되는 실제 문제가 존재하는가?  3. 검색 수요가 있는가?
4. 완전히 브라우저에서 실행 가능한가?  5. 하루 안에 구현 가능한가?
→ generic 유틸리티보다 **실용적인 도구** 우선.

### 장기 비전
Kitfolio = **a searchable library of small browser-based tools to calculate, convert, create and check.**
해자(moat)는 단일 도구가 아니라, 강한 검색 의도 + 무마찰 접근으로 반복 업무 문제를 푸는
**커지는 실용 도구 컬렉션**이다. 성공 요인: 유용한 도구 · 강한 검색 의도 · 빠른 접근 ·
일관된 UX · 확장 가능한 메타데이터 관리: 콘텐츠 생산이 아님.

---

## 기술 스택
- Next.js (App Router)
- Tailwind CSS v4
- Vercel 배포
- Google AdSense
- Google Analytics 4 + Search Console

---

## 구조 원칙
- 공개 웹 도구의 입력 데이터는 브라우저에서 처리한다.
- 외부 API는 무료 API만 활용 (유료 API, LLM API 사용 금지)
- 각 도구는 독립 페이지 (`/tool-name`)
- 허브페이지 (`/`)는 전체 도구 목록 + 카테고리 + 설명

---

## SEO 원칙
- 각 페이지 독립 메타태그 (title, description, OG)
- 구조화 데이터 (JSON-LD) 적용
- 페이지별 h1 고유, 설명 텍스트 최소 150자
- sitemap.xml 자동 생성

---

## 도구 추가 프로세스
1. 키워드 수요 확인
2. 기존 도구 UX 분석
3. 구현
4. 메타태그 + 설명 텍스트 작성
5. 허브페이지 목록 업데이트

## 우선순위 기준
검색량 > 구현 난이도 낮음 > 기존 도구 UX 열악

---

## 디자인 시스템

### 레이아웃 구조
- 공통 헤더 + 허브페이지: **Clean SaaS** 스타일 (Flex HR 툴 참고)
- 도구 페이지: 도구 성격에 따라 3가지 테마 중 하나 적용

### 테마 분기

테마(레이아웃)는 **작업 성격**으로 고른다. 직군·카테고리와 연결하지 않으며, 테마 이름은 사용자에게 노출하지 않는다.

| 테마 | 작업 성격 | 예 |
|------|------|-----------|
| **IDE / Editor** | 텍스트·코드 입력 → 변환된 텍스트·코드 출력 | JSON 포매터, 슬랙 타임스탬프, KST UTC |
| **Canvas** | 컨트롤 → 실시간 시각 미리보기 | CSS 그라데이션, PDF 합치기·나누기, 사진 용량 줄이기 |
| **Clean SaaS** | 폼 입력 → 수치·요약 결과 | 글자 수, 연봉, 연차 |

---

### 비주얼 언어: Toss 스타일 (2026-11-27 · 2026-12-03 토큰 개정)

> Kitfolio 브랜드 팔레트를 쓰고, 형태·타이포·간격·모션만 토스 디자인(TDS) 방식으로 바꾼다.
> 기준 문서는 운영자가 준 Toss DESIGN.md(TDS t1~t7 타이포, 간격 4·6·8·16·24·32, 버튼 라운드 8·10·14·16, 1px+3px 포커스 링).
> Toss 색상값(`#3182f6` 등)은 들여오지 않는다. 역할만 Kitfolio 토큰에 대응한다
> (TDS foreground = `--fg` gray-950 · body = `--fg-body` navy · muted = `--fg-muted` gray-700 · surface = `--surface` glacier-50 · 주요 CTA = glacier 면 + navy 글자).
> TDS 가 정하지 않은 값(카드 라운드·48 이상 간격·허브 히어로 48px·모션)은 Kitfolio 확장이고 토큰 주석에 "확장"으로 적는다.

- **면과 여백으로 층을 나눈다.** 기본 카드는 테두리 없는 glacier-50 면(`border: transparent`)이고, 그림자는 쓰지 않는다
  (`--shadow-card` · `--shadow-card-hover` 는 `none`). 그림자는 떠 있는 요소(`--shadow-pop`)만.
- **라운드**: 카드·패널 16px(`--radius-lg`) · 필드·버튼 14px(`--radius-md`) · 칩 8px · 배지·작은 면 6px · 카테고리 칩만 pill.
  버튼 단계 토큰 `--radius-btn-sm/md/lg/xl` = 8/10/14/16.
- **컨트롤 높이**: `--h-sm/md/lg/xl` = 32/38/48/56. 기본 버튼 48, 텍스트 필드 52, 허브 검색 56.
  모바일 터치 영역 44px 이상(접근성)은 유지한다.
- **버튼**: 채움(primary) · 고스트(`btn-ghost`, 기존 `btn-outline`도 동일한 동작). 눌림은 `scale(.96)` 이고
  `prefers-reduced-motion` 이면 끈다. 호버는 색만 한 단계.
- **필드**: glacier-50 또는 흰색 채움 + 투명 테두리, 포커스 시 흰 면 + primary 테두리. 핵심 입력의 진한 테두리(접근성 보강 규칙)는 유지한다.
- **세그먼트·탭**: 회색 트랙 + glacier 면(활성 글자 navy). 칩은 회색 면, 활성만 진하게.
- **타이포 (TDS)**: 700 은 페이지 h1·허브 히어로·결과 주 숫자만. 섹션·하위 제목과 UI 컴포넌트는 600(`--fw-heading`·`--fw-ui`), 본문 400. 650 같은 중간 굵기 금지.
  페이지 h1 30px(t1) · 섹션 h2 26px(t2) · 허브 카테고리 22px(t3) · 하위 제목·패널 제목 20px/17px · 카드 제목 17px(t5) · 본문 16px · 보조 14px · 캡션 13px(t7, 최소).
  결과는 주 숫자 t1/700, 보조 숫자 t3/600 으로 크기 차이를 둔다. 필드 라벨은 14px/600 `--fg-body`.
- **글자색 역할**: 글자는 `--fg`·`--fg-body`·`--fg-muted` 세 단계만. 보조 글자의 최저선은 `--fg-muted`(gray-700, 흰 면과 gray-100 면에서 AA 충족).
  gray-400~600 은 글자에 쓰지 않는다(`--fg-subtle` = 아이콘·placeholder·비활성 전용). 네이비 결과 카드 위 보조 글자는 primary-100.
- **한국어 줄바꿈은 낱말 단위 (2026-12-03)**: `body` 에 `word-break: keep-all` · `overflow-wrap: break-word`. 어절 중간("도구입 / 니다")에서 끊기지 않고, 긴 영어·URL 만 넘칠 때 끊긴다. 컴포넌트마다 keep-all 을 다시 주지 않는다(상속).
- **포커스 링**: `--ring` (흰색과 primary-700 이중 링, 헤더는 navy와 glacier). 입력은 2px primary 아웃라인.
- **디자인 토큰 단일 출처는 `app/globals.css` 의 `@theme`·`:root`**. 새 스타일에 `px` 를 직접 쓰지 않고 토큰을 쓴다.
  - 간격 8단계 `--space-xs/sm/md/lg/xl/2xl/3xl/4xl` = 4·6·8·16·24·32·48·64 (TDS 4~32 + 레이아웃 확장 48·64). 12·20·28 같은 사이값은 쓰지 않는다.
    쓰임: 라벨과 필드 8 · 묶음 안 요소 16 · 카드 안쪽·필드 사이·제목과 내용 24 · 카드 사이·두 열 사이 32 · 섹션 안 큰 블록 48 · 섹션 사이 64.
  - 글자 10단계 `--text-display · t1~t7 · body · body-sm` = 48 · 30·26·22·20·17·15·13 · 16 · 14 (TDS t1~t7 + st10·st11 + 확장 display), 행간 `--lh-*`
  - 굵기 `--fw-title`(700) · `--fw-heading`·`--fw-ui`(600) · `--fw-medium`(500, 숫자 보조) · `--fw-body`(400)
  - 라운드 `--radius-xs/sm/md/lg · pill` = 6·8·14·16 + 버튼 `--radius-btn-sm~xl` 8·10·14·16, 높이 `--h-sm~xl`, 모션 `--dur-fast/base/slow` + `--ease`, 글자색 `--fg*`, 표면·상태색 `--surface` `--line` `--white` `--danger*` `--warning`
  - 예외: 1~2px 헤어라인, 음수 마진 보정, 가이드 도해 목업(`.kf-gfig-*`), 고정 크기 컨트롤(아이콘·핸들).
- **상태·에러·완료 알림은 화면에 직접 그리지 않고 토스트로 일괄 처리한다** (`app/lib/toast.ts` · `ToastHost`, 루트 레이아웃에 한 번 마운트).
  `toast.success/error/warning/info(message)`, 상태로 존재하는 메시지는 `useToastOnChange(message, kind)` · `useToastNotice({kind, message})`,
  복사는 `copyText()`(`app/lib/clipboard.ts`)가 결과 토스트까지 띄운다. 같은 `key` 는 교체되고, 메시지가 사라지면 토스트도 걷힌다.
  화면에 남기는 것: 입력 전 안내(빈 상태 문구), 스크린리더 전용(`sr-only` aria-live), 결과 영역 자체. 인라인 `role="alert"`/`role="status"` 박스는 새로 만들지 않는다.
- **너비는 full-width 기본.** 폭은 래퍼(`.kf-main` 1216 · 본문 래퍼 `.kf-legal`/`.kf-article`/`.kf-support-content` · 작업 영역의 열 비율)에서만 정하고,
  그 안의 텍스트·컨트롤·카드는 `width: 100%` 로 가득 채운다. 개별 UI 에 `width`·`max-width`·`min-width` 의 px/ch 고정 금지
  (예외: 아이콘·아바타·썸네일 같은 정사각 고정 크기, QR·썸네일 미리보기 같은 미디어, 터치 영역 44px).
  좌우 분할 작업 영역은 `380px 1fr` 같은 px 열 대신 `minmax(0, 1fr) minmax(0, 2fr)` 비율을 쓴다.
  선택지 묶음(QR 모양 등)은 `repeat(N, minmax(0, 1fr))` 로 균등 분할한다.
- **줄바꿈은 자동이 기본**이고, 끊는 위치를 정하고 싶은 카피는 문구 안에 `\n` 을 넣는다
  (제목·리드·카드 설명·FAQ·지원 문단은 `white-space: pre-line`). 제목은 `text-wrap: balance`, 본문은 `pretty`.
- **구분선 금지.** 영역은 `1px` 선이 아니라 여백(`--space-*`)과 면 색 차이로 나눈다. 허용되는 선은 강조용 두꺼운 막대(인용·콜아웃 3~4px), 탭 활성 표시(2px), 번호 마커 연결선뿐이다.
- **버튼과 링크는 기본·호버·포커스·방문 상태 모두 밑줄을 쓰지 않는다.** 본문·법적 고지·출처 링크도 포함한다.
  보조 동작과 링크는 테두리 없는 고스트 버튼으로 만든다. 평소에는 투명하게 두고 호버 시 glacier-100 배경을 쓴다. 문장 속 링크는 굵기와 화살표로 구별한다.
  키보드 포커스 링과 링크·버튼의 HTML 의미를 유지한다. 탭의 활성 표시선과 사용자가 문서에 지정한 밑줄 서식은 별개다.
- **경력기술서·포트폴리오 빌더(`app/folio.css`)와 프롬프트(`/prompts`)도 같은 규칙**: 빌더 UI(`.fb-*`)와 프롬프트 목록·상세(블로그 클래스 재사용)는
  전부 공통 토큰만 쓰고 구분선·그림자·고정 폭 없이 면과 여백으로 나눈다. 알림은 토스트(저장 실패·불러오기·YAML 오류), PC 는 좌 미리보기 · 우 편집, 모바일은 위 편집 · 아래 미리보기.
  단, **문서 자체**(A4 경력기술서 `.rf-doc` · 1920×1080 슬라이드 `.pf-*`)는 인쇄·PDF 산출물이라 문서 전용 토큰(`.folio-doc`)과 고정 px 를 유지한다.
- **IDE 다크 출력 · Canvas 체커보드**는 Kitfolio 고유 규칙이라 그대로 둔다.
- 가이드 도해(`GuideFigure`) 목업 CSS 는 실제 화면 스타일을 따라간다. 컴포넌트 스타일을 바꾸면 `.kf-gfig-*` 도 같이 본다.

### 공통 레이아웃 / 스타일 규칙 (2026-06-12 개정)

> 아래 규칙은 기존 테마별 가이드보다 우선한다.

1. **배경**: 개발 / 디자인 / 텍스트 · 모든 테마의 페이지 배경은 `--white`.
   글로벌 CSS(`body`)에 공통 적용. (IDE 다크는 페이지 전체가 아니라 **출력 박스 내부에만** 적용)
2. **콘텐츠 영역**: 모든 테마 공통 `max-width: 1216px` · 공통 레이아웃 컴포넌트(`.kf-main`)로 반영.
3. **공통 컴포넌트 구조**: 루트 `app/layout.tsx`가 헤더 / 본문 / 푸터를 공통 컴포넌트로 렌더.
   ```
   layout.tsx
   ├ SiteHeader.tsx          (공통 헤더: 언어·액티브 카테고리는 URL에서 도출)
   ├ <main class="kf-main">{children}</main>
   └ SiteFooter.tsx          (공통 푸터)
   ```
4. **테마별 인풋-출력 박스 형태** (PC 는 좌 = 프리뷰·결과, 우 = 입력)
   - **개발 (IDE)**: 1개의 박스가 좌우 2열로 분할. 좌 = 출력 박스(IDE 다크) · 우 = 인풋(화이트).
   - **디자인 (Canvas)**: 1개의 박스가 좌우 2열로 분할. 좌 = 출력(그레이 프리뷰) · 우 = 인풋(화이트).
   - **텍스트 (Clean)**: 인풋과 출력 박스를 각각 별도로 배치. 좌 = 출력 · 우 = 인풋. 출력은 카드 2열 그리드 또는
     1개 박스 내 요소 배치 등 유동적으로 적용. 인풋·출력 모두 화이트 박스(테두리로 구분),
     주요 메트릭 1개만 primary 컬러 강조.
5. **페이지 헤더 / 뱃지 / 설명 영역**: 모든 테마 공통 스타일 · `PageHead` 컴포넌트(`.kf-pagehead`) 사용.
6. **페이지 구성 (2026-11-28 개정)**: **PC 는 좌측 = 프리뷰·결과, 우측 = 입력**(오른손으로 입력하기 편하게),
   **모바일은 위 = 입력, 아래 = 결과**. DOM 은 항상 입력이 먼저(모바일 순서)이고, 두 칸 작업 영역 컨테이너는
   `globals.css` 맨 아래 `direction: rtl` 목록(자식은 `ltr`)에 등록해 PC 에서만 좌우를 뒤집는다. 열 템플릿은 그대로 둔다.
   새 도구의 작업 영역 컨테이너(`.xx-work` 등)는 이 목록에 반드시 추가한다. 이미지 크롭처럼 미리보기를 직접 조작하는 도구는
   미리보기를 위(모바일)·왼쪽(PC)에 두고 컨트롤이 그 아래·오른쪽에 온다.
7. **인풋 높이**: 모바일 텍스트 편집기는 최소 240px에서 콘텐츠에 따라 최대 600px까지 늘어난다.
   일반 폼 필드는 해당 입력에 맞는 크기를 사용한다.

---

### 도구 카드 아이콘과 간격

- 도구마다 `app/components/ToolIcon.tsx`에 slug와 Phosphor 아이콘을 등록한다. `@phosphor-icons/react/dist/ssr/<Name>`에서 개별 import한다.
- 홈, 블로그, 프롬프트, 관련 도구는 모두 `<ToolIcon slug={tool.slug} />`를 쓴다. 26px duotone, glacier-800 선과 glacier 채움은 공통 컴포넌트와 `.tool-icon`에서만 정한다. 카드마다 문자나 별도 이미지를 넣지 않는다.
- 설명 행간은 1.5 이상, 제목과 설명 사이는 8px, 카드 안쪽 여백은 기본 16px이다. 새 도구는 `npm test`의 아이콘 등록 검사와 한·영 모바일/데스크톱 줄바꿈 검수를 거친다.

### 컬러 토큰

Tailwind CSS v4 `@theme` 블록에 아래 토큰을 등록해서 사용한다.

브랜드 색은 navy (#0F1B45), glacier (#69A5E3), lemon (#F4E846). 정의와 단계별 파생색은 `app/globals.css`의 @theme에서 관리한다.
- 네이비와 중립색 약 70%, 블루 약 20%, 레몬 10% 이하. 오류·성공 등 의미색은 유지한다.
- 헤더와 어두운 결과 면은 navy, 본문은 흰 면에 navy. IDE 출력은 gray-900, 헤더는 gray-800, 글자는 gray-200 또는 더 밝게 쓴다.
- 주요 버튼·선택 탭은 glacier 면에 navy 글자. 밝은 면의 작은 링크는 대비를 위해 glacier-700을 쓴다.
- 레몬은 화면당 한두 곳의 배지나 형광펜 강조에 네이비 글자와 함께 쓴다. 버튼 면과 흰 배경의 글자에는 쓰지 않는다.
- 페이지는 흰색, 도구 카드와 안내 박스는 `--surface`(glacier-50, #F0F6FC, 흰색에 glacier 10%)를 쓴다. 중첩된 입력 면은 흰색, 호버는 glacier-100으로 구분한다.

---

### 폰트

#### Google Fonts 로드
```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css" rel="stylesheet">
```

#### 폰트 스택
```css
@theme {
  --font-sans: 'Pretendard', 'Inter', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}
```

#### 용도별 규칙

| 용도 | 폰트 | 굵기 |
|------|------|------|
| 영문 UI, 숫자, 배지, 버튼 | Inter | 400 / 500 / 700 |
| 국문 본문, 설명, 레이블 | Pretendard | 400 / 500 / 700 |
| IDE 테마 전체, 코드 블록 | JetBrains Mono | 400 / 500 |
| 기본 폰트 스택 | Pretendard → Inter fallback |: |

- **700은 페이지 h1, 허브 히어로, 결과 주 숫자에만** 사용. 섹션 제목과 UI 컴포넌트(버튼·탭·칩·카드 제목)는 600, 본문은 400~500 (2026-12-03 TDS 기준 개정).
- 숫자 메트릭 (글자 수, 타임스탬프 등) 표시 시 Inter 500 사용 → 숫자 가독성 최적화.
- IDE 테마에서는 JetBrains Mono만 사용. sans-serif 혼용 금지.

---

### 공통 헤더 구조
```
[로고마크 + Kitfolio] [웹 도구] [경력기술서 NEW] [블로그] [프롬프트] [플레이그라운드] ··· [KO/EN 토글]
```
- 메뉴 단일 출처: `SiteHeader.tsx` 의 `NAV` 배열. 순서 = 웹 도구 · 경력기술서 · 블로그 · 프롬프트 · 플레이그라운드 (2026-12-24, 플레이그라운드는 KO 만).
- 액티브: 허브와 도구 페이지 = 웹 도구, `/resume-builder`·`/portfolio-builder` = 경력기술서. 메뉴 경로와 같은 페이지만 `aria-current="page"`, 하위 페이지는 `"true"`.
- 경력기술서 메뉴는 `/resume-builder` 로 가고, 두 빌더 페이지 상단의 `FolioTabs` 로 경력기술서 ↔ 포트폴리오를 전환한다 (포트폴리오는 헤더에 따로 두지 않는다).
- NEW 뱃지는 `NAV` 항목의 `isNew`. 자동 종료 없음: 떼려면 `isNew` 를 지운다.
- [프롬프트] 는 현재 언어로 공개된 업무 프롬프트가 있을 때만 보인다 (`layout.tsx` 가 `promptLangs` 를 계산해 넘긴다).
- 높이: 48px (640px 이하는 2행 88px: 1행 로고·언어, 2행 메뉴 가로 스크롤. `--header-h` 도 88px 로 바뀐다)
- 네이비 헤더에 흰 로고, 활성 메뉴는 glacier 배경에 navy 글자
- 홈 상단에 검색과 바로가기를 두고 작업 탭 오른쪽에 즐겨찾기를 둔다.
- 모바일은 주제 칩과 작업 탭을 각 줄에서 가로로 스크롤한다.

---

## 구현된 기능 목록 (2026-12-20 기준, 도구 39종)

> 2026-07-24: 동일 수식 계산기 통합 · ① 퍼센트 변화율/증가율/감소율 · MoM/YoY/QoQ/WoW 성장률(7종)을
> **성장률 계산기(`/growth-rate-calculator`)**로, ② 성장 예측(성장 예측 ≡ 복리 성장 동일 수식)을
> **복리 성장 계산기(`/compound-growth-calculator`)**로 병합. 구 URL은 next.config 308 영구 리다이렉트.
> 각 통합 페이지 본문·FAQ·가이드에 병합된 키워드(성장률·증감률·MoM·YoY·QoQ·WoW · 미래값 예측·성장 시나리오)를 병기.

> 2026-09 URL 통합 반영: CSS 단위 5종 → `/css-unit-converter`, 성장률 계열 4종 →
> `/growth-rate-calculator`, 복리 성장 → `/cagr-calculator`, 광고 지표 5종 →
> `/ad-metrics-calculator`, PDF 4종 → `/pdf-tools` 로 각각 한 페이지(`?mode=`)에 병합.
> 구 URL은 next.config 308 영구 리다이렉트. 이 통합으로 도구 수가 37종에서 21종이 되었고,
> 2026-09-11 웹접근성 도구 4종(명도대비 검사기·색각이상 시뮬레이터·HTML 접근성 검사기·
> 텍스트 확대·간격 검사기)을 추가해 25종이 되었다.
> 2026-09-15 이미지 최적화(`/image-optimizer`)와 이미지 리사이즈·크롭
> (`/image-resizer-cropper`)을 추가해 27종이 되었다. 두 도구는 책임이 다르다:
> 최적화는 픽셀 크기를 그대로 두고 용량만 줄이고, 리사이즈·크롭은 픽셀 크기와
> 남길 영역을 바꾼다.
> 2026-09-17 네 검사 도구보다 앞 단계에서 쓰는 웹접근성 체크리스트 빌더
> (`/accessibility-checklist`)를 더해 28종이 되었다.
> 2026-10-01 업무·세금 계산기 로드맵(`docs/plans/WORK_CALCULATOR_ROADMAP.md`) 1번으로
> 프리랜서 3.3% 계산기(`/freelancer-tax-calculator`)를 더해 29종이 되었다.
> 사업소득 3.3% · 기타소득 8.8% 를 `?mode=` 탭으로 전환하고, 실수령액에서 최소 지급액을
> 10원 절사까지 반영해 역산한다. 세율·근거 조문은 `app/lib/freelancer/policy.ts`,
> 출처·검증일은 `app/lib/freelancer/sources.ts` 가 단일 출처다.
> 2026-10-02 로드맵 2번으로 연차 계산기(`/annual-leave-calculator`)를 더해 30종이 되었다.
> 입사일 기준 · 회계연도 기준을 `?mode=hire|fiscal` 탭으로 전환하고, 기간은 민법 제160조로
> 입사일에서 다시 센다("1년 + 1일" 발생 규칙 · 1년 미만 연차는 입사 1년에 소멸). 퇴사 예정이면
> 두 기준의 총 발생을 비교해 정산 차이를 보여준다. 단시간 근로자는 시행령 [별표 2] 로 시간 단위.
> 일수 규칙은 `app/lib/annualleave/policy.ts`, 출처·검증일은 `app/lib/annualleave/sources.ts`,
> 기획·법령 대조 기록은 `docs/plans/annual-leave-calculator.md`.
> 2026-10-20 KST UTC 변환기(`/kst-utc-converter`)를 더해 31종이 되었다.
> UTC → KST · KST → UTC 단건 변환과 같은 화면의 언어별 변환 코드(JavaScript · TypeScript ·
> Python · Java · Go · C#)를 제공한다. KST 는 UTC+09:00 고정(과거 표준시·서머타임 재현 제외).
> 시간대 없는 입력은 고른 입력 시간대로 읽고, 문자열의 시간대가 다르면 오류로 안내한다.
> 함수 본문은 입력과 무관한 재사용 코드이고 현재 입력은 호출 예제·예상 출력에만 들어간다.
> 변환 엔진은 `app/lib/kstutc/convert.ts`, 코드 예제는 `app/lib/kstutc/snippets.ts`,
> 출처·검증일은 `app/lib/kstutc/sources.ts`. 첫 출시에서 일괄 변환·CSV·SQL·세계 시간대·코드 실행은 제외.
> 같은 날 슬랙 메시지 빌더(`/slack-message-builder`)를 더해 32종이 되었다.
> 블록 단위 에디터(제목·텍스트·필드·보조 문구·이미지·버튼 묶음·텍스트+버튼·구분선)로 쓴 봇 메시지를
> Block Kit JSON 과 chat.postMessage curl · Node.js · Python · Incoming Webhook 코드로 바꾼다.
> 출력은 `section` + mrkdwn 기본, 직접 입력한 `& < >` 만 이스케이프하고 툴바로 넣은 링크·멘션·날짜 토큰은 보존한다.
> 토큰 입력란은 없고 코드는 환경 변수(`SLACK_BOT_TOKEN` · `SLACK_WEBHOOK_URL`)를 읽는다. 실제 발송은 하지 않는다.
> 모델 `app/lib/slackmsg/model.ts`, 직렬화 `blocks.ts`, mrkdwn·미리보기 파서 `mrkdwn.ts`, 한도 `limits.ts`,
> 코드 생성 `snippets.ts`, 출처·검증일 `sources.ts`, 기획 `docs/plans/slack-message-builder.md`.
> 첫 출시에서 JSON 불러오기·rich_text 출력·셀렉트 등 버튼 외 요소·모달·App Home 은 제외.
> 2026-10-22 로드맵 4번으로 실업급여 계산기(`/unemployment-benefit-calculator`)를 더해 33종이 되었다.
> 퇴직 전 3개월 평균임금의 60%에 이직일 기준 상한(2026 기초일액 113,500원 · 1일 68,100원)과
> 하한(최저임금 × 1일 소정근로시간 × 80%, 8시간 66,048원)을 적용하고, [별표 1]로 소정급여일수를 정한다.
> 수급기간 12개월과 대기 7일로 "다 받기 위한 마지막 신청일"을 역산하고, 조기재취업수당·피보험단위기간 180일 추정을 보여준다.
> 이직 사유는 판정하지 않고 선택값에 따라 경고만 한다. 평균임금 산정은 퇴직금 계산기와 공용 모듈 `app/lib/wage/average.ts`.
> 정책 기간 `app/lib/unemployment/policy.ts`(2024~2026, 주 지급일수·상한 방식도 기간 값), 엔진 `calculator.ts`,
> 출처·확인일 `sources.ts`, 기획 `docs/plans/unemployment-benefit-calculator.md`.
> 2026-09 보고된 개편안(주 6일 지급 · 상한 하한 연동)과 반복수급 감액은 시행 전이라 미반영. 법령 원문 대조 후 승격 검토.
> 2026-10-22 로드맵 3번으로 부가세 계산기(`/vat-calculator`)를 더해 34종이 되었다.
> 일반과세 · 간이과세를 `?mode=general|simplified` 탭으로 전환한다. 일반과세는 공급가액 → 합계와
> 합계 → 공급가액을 계산하고, 역산은 영수증 방식(합계 × 100/110 반올림)과 세금계산서 방식
> (공급가액 + 10% 1원 미만 처리 = 합계)을 함께 보여줘 1원 차이와 "해 없음"을 설명한다. 금액은 정수로만 계산한다.
> 간이과세는 시행령 제111조 업종별 부가가치율 6구분 · 매입공제 0.5% · 카드 발행세액공제
> (2026. 12. 31. 까지 1.3%·연 1천만 원) · 환급 없음 · 납부 면제 4,800만 원 미만(12개월 환산) ·
> 간이과세 기준 1억 400만 원(부동산임대업 4,800만 원)을 반영하고 일반과세 세액과 비교한다.
> 정책 데이터 `app/lib/vat/policy.ts`(기간 테이블), 엔진 `calculator.ts`, 출처·검증일 `sources.ts`,
> 기획·법령 대조 기록 `docs/plans/vat-calculator.md`. 첫 출시에서 품목 여러 줄·일반과세 분기 신고·
> 의제매입세액공제·겸업 안분·영세율·면세는 제외.
> 같은 날 로드맵 5번(보류 해제)으로 종합소득세 계산기(`/income-tax-calculator`)를 더해 35종이 되었다.
> 대상은 3.3% 원천징수를 받은 인적용역 사업소득 프리랜서 하나다. 직전연도 수입으로 단순경비율(3,600만 미만) ·
> 기준경비율 · 복식부기의무자(7,500만 이상, 범위 밖)를 판정하고, 단순경비율 · 기준경비율(배율 2.8 상한) ·
> 간편장부(실제 경비)를 한 화면에서 비교해 5월 환급·추가 납부액(소득세 + 지방소득세)을 보여준다.
> 소규모사업자(직전 4,800만 미만·신규)가 아니면 추계에 무기장가산세 max(산출세액 20%, 수입 0.07%)를 붙이고,
> 간편장부가 추계와 같아지는 최소 실제 경비를 이분 탐색으로 역산한다. 공제는 인적공제 · 국민연금 · 표준세액공제 7만원만.
> 기본세율표는 `app/lib/tax/brackets.ts` 로 추출해 연봉 계산기와 공유한다. 정책 `app/lib/incometax/policy.ts`,
> 경비율 고시 `expense-rates.ts`(귀속연도 키 · 0.1% 단위 정수 · 고시 미반영 연도는 최근 고시로 추정 표시),
> 엔진 `calculator.ts`, 출처 `sources.ts`, 기획 `docs/plans/income-tax-calculator.md`.
> 경비율은 화면에서 직접 고칠 수 있다(홈택스 업종코드 조회값 입력). 첫 출시 업종은 940909 하나.
> 2026-11-24 auto-folio(별도 저장소, yml → 경력기술서 A4 · 포트폴리오 1920×1080 PDF)를 브라우저 저장 방식으로 이식해
> 경력기술서 빌더(`/resume-builder`)와 포트폴리오 빌더(`/portfolio-builder`)를 더해 현재 37종이다.
> 두 도구는 **공통 프로필 하나**(이름·연락처·소개·경력·학력·활동)를 함께 쓰고, 지원처별 문서를 그 위에 덮어쓴다(deep-merge, 문서 우선).
> 편집은 폼 에디터와 yml 탭(auto-folio 작성 형식 그대로) 두 가지이며 같은 데이터를 고친다. 저장은 localStorage 키 `kf:folio:v1`(KO 페이지) · `kf:folio:v1:en`(EN 페이지)로 페이지 언어마다 따로이고(영문 페이지는 영문 예시로 시작),
> yml 내려받기(문서 + 프로필 병합본)·전체 백업·불러오기(백업이면 전체 교체, 아니면 새 문서)로 보관한다.
> PDF 는 서버 Playwright 대신 **브라우저 인쇄**: 인쇄 시에만 문서를 body 직속 포털로 그리고 `@page`(A4 · 1920px×1080px)를 주입한다.
> 다이어그램은 mermaid(securityLevel strict)를 다이어그램이 있을 때만 동적 import 한다. 이미지는 브라우저에서 줄인 JPEG data URL(포트폴리오 표지·엔딩의 회사 로고 `logo` 만 투명 배경 유지 PNG, 비우면 회사명 텍스트).
> 문서 라벨 언어(한국어·English)는 페이지 언어와 별개로 문서마다 고른다. 문서 글꼴은 yml `font` 키로 문서마다 고른다: Pretendard(기본, 사이트 공통 로드) · SUIT · 나눔스퀘어 · 나눔고딕 (`app/lib/folio/fonts.ts`, 고른 문서가 있을 때만 jsDelivr npm 고정 버전·Google Fonts 스타일시트를 붙이고, 인쇄는 `document.fonts.ready` 뒤). 문장이 들어가는 칸은 모두 텍스트에리어(B · I · U 미니 에디터, Ctrl/⌘+B·I·U)이고, 입력한 줄바꿈은 렌더에서 `<br>` 로 살린다. 인라인 서식 표기는 `**굵게**` · `*기울임*` · `++밑줄++` (렌더 `RichText.tsx` 의 `Inline`). 예시 데이터는 가상 인물 홍길동(EN: Gildong Hong)이다(실제 이력 미포함). 작업 영역은 미리보기 왼쪽 · 편집 오른쪽.
> 변환 `app/lib/folio/transform.ts`(auto-folio `lib/content.mjs` 이식), 폼 텍스트 규칙 `text.ts`, yml `yaml.ts`, 저장 `storage.ts`,
> 렌더 `app/components/folio/{ResumeDoc,PortfolioDoc}.tsx`, 작업 영역 `FolioBuilder.tsx`, 스타일 `app/folio.css`(두 페이지에서만 import),
> 검사 `app/lib/folio/__tests__/folio.test.ts`. 첫 출시에서 템플릿 선택·섹션 순서 변경·클라우드 동기화·AI 첨삭은 제외.

> 2026-12-13 한글 로마자 변환기(`/korean-romanizer`)를 더해 38종이 되었다. 국어의 로마자 표기법(문화체육관광부 고시 제2014-42호)을 따른다.
> 표기 대상 세 가지(일반 · 인명 · 주소)를 작업 영역 안의 세그먼트로 고른다(`?mode=` 아님). 일반은 연음 · 비음화 · 유음화 · 구개음화 · ㅎ 축약을 반영하고
> 된소리는 적지 않으며, 입력을 체언으로 보고 ㄱ·ㄷ·ㅂ 뒤 ㅎ 을 밝혀 적는다(묵호 Mukho). ㄴ+ㄹ 은 ll 이 기본이고, 세 음절 이상 낱말 끝의 로·량·란·론·료만 nn(신문로 Sinmunno).
> 인명은 성과 이름을 띄우고 이름 안 음운 변화를 적지 않으며(한복남 Han Boknam), 표기 일람대로 적은 성(Gim)과 흔히 쓰는 성 표기(Kim)를 함께 보여 준다.
> 주소는 도·시·군·구·읍·면·리·동·가 앞 붙임표, 시·군·읍 생략 옵션, 특별시·광역시는 이름 + si. ㄴ 첨가 · 사전 예외 발음 · 용언 ㅎ 축약 · 도로명 영문 표기는 범위 밖(limitations).
> 엔진 `app/lib/romanize/romanize.ts`(표기법 본문 예시를 테스트로 대조), 출처·확인일 `sources.ts`.

> 2026-12-20 이미지 프롬프트 생성기(`/image-prompt-generator`)를 더해 39종이 되었다. 용도 프리셋 7개(제품 광고 사진·포스터·로고 시안·프로필 사진·영상 썸네일·카드뉴스 표지·링크 공유 이미지)를
> 고르고 주제·사용처·보는 사람·스타일·구도·색(HEX 최대 3)·비율·넣을 문구·피할 것을 채우면, 이미지 생성 AI에 붙여 넣을 프롬프트를 정해진 라벨 줄 순서로 조립한다(AI 호출 없음, 저장·계측 없음).
> 문구가 있으면 철자 그대로 넣으라는 지시, 없으면 글자 금지 지시를 붙이고, 한두 요소만 바꾸는 수정 요청과 용도별 생성 후 확인 목록을 함께 보여 준다. 프롬프트 언어(한국어·English)는 페이지 언어와 별개로 고른다.
> 핫한디자인 가이드·PDF 자료집(All rights reserved)을 참고했지만 문장은 옮기지 않았고, 작성 공식(목적·대상·스타일·구도·색·비율·제한)만 아이디어로 썼다. 엔진 `app/lib/imageprompt/build.ts`.

> 2026-09-13: 텍스트 확대·간격 검사기에 **JSX·TSX 소스 형식**과 **Tailwind CSS 모드** 추가.
> 기존 페이지 확장이라 도구 수는 늘지 않는다. JSX 는 `@babel/parser` 로 **구문만 읽어**
> 마크업으로 바꾸고(`app/lib/textscale/jsx.ts`, 실행하지 않는다), Tailwind 는
> `tailwindcss` 의 `compile()` 을 **브라우저 안에서** 돌려 마크업에 실제로 쓰인 클래스만
> CSS 로 만든다(`app/lib/textscale/tailwind.ts`). CDN 스크립트·빌드 서버를 부르지 않으므로
> "입력한 코드는 페이지 밖으로 나가지 않는다"는 전제가 그대로 유지된다.
> 두 모듈 모두 동적 import 로만 로드해 SEO 본문만 읽는 방문자는 파서·엔진 번들을 받지 않는다.
> Tailwind 기본 stylesheet 는 `npm run gen:tailwind-css` 로 굽는다
> (`app/lib/textscale/tailwind-css.ts` · tailwindcss 버전을 올리면 다시 실행).

> 2026-12-03: 37종 레지스트리·화면 카피 전면 수정(계획 `docs/plans/copy-rewrite-plan.md`, 기준은 위 "카피 기준").
> 이름 변경: PDF 도구 → PDF 합치기·나누기(Merge and Split PDF) · 이미지 최적화 → 사진 용량 줄이기(Compress Image) ·
> 이미지 리사이즈·크롭 → 사진 크기 조절·자르기(Resize and Crop Image) · 글자 수·단어 수 카운터 → 글자수 세기 ·
> 광고 지표 계산기 → ROAS·광고 지표 계산기 · 그라디언트 생성기 → CSS 그라데이션 생성기(CSS Gradient Generator) ·
> EN Korea Salary Calculator · Korea Severance Pay Calculator. 슬러그는 그대로다.
> 함께 바뀐 동작: ① 음력 양력 변환기를 중국 음력(lunar-javascript, UTC+8)에서 **한국 음력**으로 교체. 1901~2049년은
> 한국천문연구원 역서 기반 표(korean-lunar-calendar), 2050~2100년은 합삭·중기를 한국 표준시로 판정한 계산으로
> `app/lib/lunar/table.ts` 를 생성한다(`npm run gen:lunar-table`, 두 라이브러리는 devDependency, 화면은 표만 읽는다).
> 한국천문연구원 변환 결과 21개 날짜와 1901~2050년 매일을 테스트로 대조한다. ② 슬랙 타임스탬프는 자릿수로 초·밀리초·
> 마이크로초·나노초를 판별. ③ 사진 용량 줄이기 GA4 용량 파라미터를 구간으로. ④ 유연근무 공휴일 표에 2026. 4. 30. 개정
> 관공서 공휴일 규정(노동절·제헌절·임기만료 선거일)을 반영(`app/lib/flexwork/sources.ts`).
> 남은 사실 확인·엔진 과제는 계획 문서 9절.

> 현재 `app/lib/content.ts` 레지스트리에 `ready: true`로 등록되어 KO(루트)·EN(`/en`)
> 양 언어로 라이브 중인 도구 전체 목록. 아래 "도구 로드맵"은 초기 기획 단계의 원안이며,
> 실제 구현 현황은 이 표가 우선한다.

| No | 분류 | 기능명 | KO 경로 | EN 경로 | 기능 요약 |
|---|---|---|---|---|---|
| 1 | 문서·이미지 | 글자수 세기 / Character Counter | `/character-counter` | `/en/character-counter` | 붙여 넣은 글의 공백 포함·제외 글자 수와 바이트, 단어·문장 수를 바로 셉니다. |
| 2 | 문서·이미지 | PDF 합치기·나누기 / Merge and Split PDF | `/pdf-tools` | `/en/pdf-tools` | 여러 PDF를 한 파일로 합치거나 페이지별로 나눕니다. 회전과 페이지 삭제도 되고, 파일은 어디에도 올라가지 않습니다. |
| 3 | 문서·이미지 | 사진 용량 줄이기 / Compress Image | `/image-optimizer` | `/en/image-optimizer` | PNG·JPG·WebP 사진의 픽셀 크기는 그대로 두고 형식과 품질만 바꿔 용량을 줄입니다. |
| 4 | 문서·이미지 | 사진 크기 조절·자르기 / Resize and Crop Image | `/image-resizer-cropper` | `/en/image-resizer-cropper` | 사진을 원하는 픽셀 크기로 조절하거나 1:1·16:9 같은 비율로 잘라 저장합니다. |
| 5 | 문서·이미지 | 경력기술서 빌더 / Resume Builder | `/resume-builder` | `/en/resume-builder` | 공통 프로필 하나로 회사별 경력기술서를 작성하고 A4 PDF로 저장합니다. |
| 6 | 문서·이미지 | 포트폴리오 빌더 / Portfolio Builder | `/portfolio-builder` | `/en/portfolio-builder` | 프로젝트 케이스를 정해진 흐름의 16:9 슬라이드로 만들고 PDF로 저장합니다. |
| 7 | 문서·이미지 | 한글 로마자 변환기 / Korean Romanizer | `/korean-romanizer` | `/en/korean-romanizer` | 한글 이름·지명·주소를 국어의 로마자 표기법에 맞춰 발음 변화까지 반영한 로마자로 바꿉니다. |
| 8 | 문서·이미지 | 이미지 프롬프트 생성기 / Image Prompt Generator | `/image-prompt-generator` | `/en/image-prompt-generator` | 용도·스타일·비율을 고르면 이미지 생성 AI에 붙여 넣을 프롬프트와 생성 후 확인할 목록을 만들어 줍니다. |
| 9 | QR 코드 | QR 코드 생성기 / QR Code Generator | `/qr-code-generator` | `/en/qr-code-generator` | 링크를 QR 코드로 만들고 모양과 색을 골라 PNG·SVG로 내려받습니다. |
| 10 | QR 코드 | QR 코드 읽기 / QR Code Reader | `/qr-code-reader` | `/en/qr-code-reader` | 사진·캡처 속 QR 코드를 붙여 넣거나 파일로 고르거나 카메라로 읽어 링크와 내용을 확인합니다. |
| 11 | 날짜·시간 | KST UTC 변환기 / KST ↔ UTC Converter | `/kst-utc-converter` | `/en/kst-utc-converter` | UTC와 한국 시간을 서로 바꾸고, 날짜가 넘어가는지와 언어별 변환 코드를 함께 보여 줍니다. |
| 12 | 날짜·시간 | 슬랙 타임스탬프 변환기 / Slack Timestamp Converter | `/slack-timestamp-converter` | `/en/slack-timestamp-converter` | Unix 타임스탬프를 날짜로, 날짜를 타임스탬프와 Slack 날짜 구문으로 바꿉니다. |
| 13 | 날짜·시간 | 시간 더하기 빼기 계산기 / Time Calculator | `/time-calculator` | `/en/time-calculator` | 시·분·초를 여러 줄 더하고 빼서 합계를 구하고, 소수점 시간·총 분으로도 복사합니다. |
| 14 | 날짜·시간 | 시간 단위 변환기 / Time Converter | `/time-converter` | `/en/time-converter` | 분·시간·일·주·개월·년을 서로 환산하고, 하루 8시간 근무 기준으로도 계산합니다. |
| 15 | 날짜·시간 | 음력 양력 변환기 / Lunar Calendar Converter | `/lunar-solar-converter` | `/en/lunar-solar-converter` | 음력 생일·제사 날짜를 양력으로, 양력을 음력으로 바꾸고 윤달과 띠까지 확인합니다. |
| 16 | 근무·휴가 | 유연근무 잔여시간 계산기 / Flex Work Calculator | `/flex-work-calculator` | `/en/flex-work-calculator` | 휴가와 공휴일을 빼고 이번 달 남은 근무시간과 하루 평균 필요시간을 계산합니다. |
| 17 | 근무·휴가 | 연차 계산기 / Korea Annual Leave Calculator | `/annual-leave-calculator` | `/en/annual-leave-calculator` | 입사일로 지금까지 생긴 연차와 다음 발생일·소멸일을 계산하고, 회계연도 기준과 비교해 퇴사 때 정산할 일수를 보여줍니다. |
| 18 | 급여·세금 | 연봉 실수령액 계산기 / Korea Salary Calculator | `/salary-calculator` | `/en/salary-calculator` | 세전 연봉이나 월급에서 4대보험과 세금을 뺀 월 실수령액과 공제 내역을 계산합니다. |
| 19 | 급여·세금 | 퇴직금 계산기 / Korea Severance Pay Calculator | `/severance-pay-calculator` | `/en/severance-pay-calculator` | 입사일과 퇴직 전 3개월 임금으로 예상 퇴직금(세전)과 1일 평균임금을 계산합니다. |
| 20 | 급여·세금 | 프리랜서 3.3% 계산기 / Korea Freelancer Tax Calculator (3.3%) | `/freelancer-tax-calculator` | `/en/freelancer-tax-calculator` | 외주비·강연료에서 3.3%·8.8%를 떼고 받을 금액과, 받고 싶은 금액에 맞춰 청구할 금액을 계산합니다. |
| 21 | 급여·세금 | 종합소득세 계산기 / Korea Income Tax Calculator for Freelancers | `/income-tax-calculator` | `/en/income-tax-calculator` | 3.3%를 떼인 프리랜서의 1년 수입으로 5월 환급액이나 추가 납부액을 계산하고, 경비율 신고와 장부 신고를 비교합니다. |
| 22 | 급여·세금 | 부가세 계산기 / Korea VAT Calculator | `/vat-calculator` | `/en/vat-calculator` | 공급가액에 부가세를 더하거나 합계에서 공급가액을 역산하고, 간이과세자가 낼 부가세와 납부 면제 여부를 계산합니다. |
| 23 | 급여·세금 | 실업급여 계산기 / Korea Unemployment Benefit Calculator | `/unemployment-benefit-calculator` | `/en/unemployment-benefit-calculator` | 퇴직 전 임금·나이·가입기간으로 실업급여 하루 금액과 총액을 계산하고, 다 받기 위한 마지막 신청일을 알려줍니다. |
| 24 | 광고·성과 | ROAS·광고 지표 계산기 / ROAS and Ad Metrics Calculator | `/ad-metrics-calculator` | `/en/ad-metrics-calculator` | 광고비와 매출로 ROAS를 구하고, 목표 ROAS에서 쓸 수 있는 광고비를 거꾸로 계산합니다. CPA·CPC·CPM·CTR도 탭으로 계산합니다. |
| 25 | 광고·성과 | 광고 예산 페이싱 계산기 / Ad Budget Pacing Calculator | `/ad-budget-pacing-calculator` | `/en/ad-budget-pacing-calculator` | 기간 진행률과 예산 소진율을 비교해 과다·부족 집행을 알려 주고, 남은 기간의 하루 예산을 계산합니다. |
| 26 | 광고·성과 | 퍼널 전환율 계산기 / Funnel Conversion Calculator | `/funnel-conversion-calculator` | `/en/funnel-conversion-calculator` | 단계별 인원수로 전환율·이탈률과 가장 약한 구간을 찾고, 목표 전환 수에서 필요한 방문 수를 거꾸로 계산합니다. |
| 27 | 광고·성과 | 성장률 계산기 / Growth Rate Calculator | `/growth-rate-calculator` | `/en/growth-rate-calculator` | 이전 값과 현재 값으로 증감률·MoM·YoY를 계산하고, 목표까지 필요한 성장률과 원래 값도 거꾸로 구합니다. |
| 28 | 광고·성과 | CAGR 계산기 / CAGR Calculator | `/cagr-calculator` | `/en/cagr-calculator` | 시작 값·종료 값·기간으로 연평균 성장률(CAGR)을 구하고, 복리 성장 탭에서 몇 년 뒤 예상 값도 계산합니다. |
| 29 | 코드·웹 제작 | JSON 포매터 / JSON Formatter | `/json-formatter` | `/en/json-formatter` | 붙여 넣은 JSON을 들여쓰기와 색으로 정렬하고, 문법 오류를 찾거나 한 줄로 압축합니다. |
| 30 | 코드·웹 제작 | 슬랙 메시지 빌더 / Slack Message Builder | `/slack-message-builder` | `/en/slack-message-builder` | 슬랙 웹훅·봇 메시지를 블록으로 쓰고, Block Kit JSON과 curl·Node.js·Python 호출 코드로 복사합니다. |
| 31 | 코드·웹 제작 | CSS 단위 변환기 / CSS Unit Converter | `/css-unit-converter` | `/en/css-unit-converter` | px와 rem을 서로 바꾸고, 탭을 바꿔 em·vw·%·ms도 변환합니다. |
| 32 | 코드·웹 제작 | CSS 그라데이션 생성기 / CSS Gradient Generator | `/css-gradient` | `/en/css-gradient` | linear·radial·conic 그라데이션을 미리보기로 만들고 CSS 코드를 복사합니다. |
| 33 | 코드·웹 제작 | Tailwind 팔레트 생성기 / Tailwind Palette | `/tailwind-palette-generator` | `/en/tailwind-palette-generator` | 베이스 HEX 하나로 Tailwind용 50~950 11단계 팔레트를 만들고 코드로 복사합니다. |
| 34 | 코드·웹 제작 | OG 미리보기 테스트 / Open Graph Preview Tester | `/open-graph-preview` | `/en/open-graph-preview` | OG 이미지와 제목·설명이 카카오톡·X 등 7개 플랫폼 링크 카드에서 어떻게 보이는지 비교합니다. |
| 35 | 웹 접근성 | HTML 접근성 검사기 / HTML Accessibility Checker | `/html-accessibility-checker` | `/en/html-accessibility-checker` | HTML을 붙여 넣으면 alt·label·헤딩·탭 순서 문제를 줄 위치와 함께 찾습니다. |
| 36 | 웹 접근성 | 명도대비 검사기 / Color Contrast Checker | `/color-contrast-checker` | `/en/color-contrast-checker` | 글자색과 배경색의 WCAG 명도대비를 검사하고, 미달하면 가장 가까운 통과 색을 제안합니다. |
| 37 | 웹 접근성 | 색각이상 시뮬레이터 / Color Blindness Simulator | `/color-blindness-simulator` | `/en/color-blindness-simulator` | 시안·스크린샷을 색각 조건별로 바꿔 원본과 나란히 보고, 색만으로 구분한 곳을 찾습니다. |
| 38 | 웹 접근성 | 텍스트 확대·간격 검사기 / Text Scaling & Spacing Checker | `/text-scaling-checker` | `/en/text-scaling-checker` | 코드를 붙여 넣으면 200% 확대, 320px 리플로, WCAG 간격을 적용한 화면을 원본과 나란히 보여줍니다. |
| 39 | 웹 접근성 | 웹접근성 체크리스트 빌더 / Web Accessibility Checklist Builder | `/accessibility-checklist` | `/en/accessibility-checklist` | KWCAG·WCAG 2.2 항목으로 프로젝트 체크리스트를 만들고 담당·상태·근거를 기록합니다. |

---

## 도구 로드맵

| # | 도구 | 국문명 | URL | 설명 | 상태 |
|---|------|--------|-----|------|------|
| 1 | JSON Formatter / Validator | JSON 포매터 | `/json-formatter` | JSON 문자열을 붙여넣으면 들여쓰기·색상 강조로 포맷팅. 문법 오류 감지 및 유효성 검사 포함 | ✅ |
| 2 | Base64 Encoder / Decoder | Base64 인코더·디코더 | `/base64` | 텍스트 또는 파일을 Base64로 인코딩하거나 디코딩. 완전 클라이언트 사이드 처리 | ⬜ |
| 3 | URL Encoder / Decoder | URL 인코더·디코더 | `/url-encoder` | URL 특수문자를 퍼센트 인코딩으로 변환하거나 원래 문자열로 복원 | ⬜ |
| 4 | Unix Timestamp Converter | 유닉스 타임스탬프 변환기 | `/timestamp` | Unix timestamp ↔ 사람이 읽을 수 있는 날짜·시간 양방향 변환. 현재 시각 실시간 표시 | ⬜ |
| 5 | Character / Word Counter | 글자 수·단어 수 카운터 | `/character-counter` | 텍스트 입력 시 글자 수·단어 수·문장 수·줄 수 실시간 집계. SNS 글자 수 제한 안내 포함 | ✅ |
| 6 | CSS Gradient Generator | CSS 그라데이션 생성기 | `/css-gradient` | linear/radial/conic 그라데이션을 시각적으로 편집하고 CSS 코드 즉시 복사 | ✅ |
| 7 | Color Picker / HEX-RGB Converter | 색상 변환기 | `/color-converter` | HEX·RGB·HSL·HSV 간 상호 변환. 컬러 피커 UI와 팔레트 저장 기능 | ⬜ |
| 8 | Cron Expression Generator | 크론 표현식 생성기 | `/cron-generator` | 크론 스케줄을 UI로 설정하면 표현식 자동 생성. 다음 실행 시각 미리보기 포함 | ⬜ |
| 9 | Markdown to HTML | 마크다운 → HTML 변환기 | `/markdown-to-html` | 마크다운 텍스트를 실시간으로 HTML로 변환. 좌우 분할 미리보기 제공 | ⬜ |
| 10 | Lorem Ipsum Generator | 로렘 입숨 생성기 | `/lorem-ipsum` | 단락·단어·문장 수를 지정해 더미 텍스트 생성. 한국어 더미 텍스트 옵션 포함 | ⬜ |
| 11 | Image to Base64 | 이미지 → Base64 변환기 | `/image-to-base64` | 이미지 파일을 Base64 문자열로 변환. Data URL 형식 복사 및 미리보기 제공 | ⬜ |
| 12 | JWT Decoder | JWT 디코더 | `/jwt-decoder` | JWT 토큰을 붙여넣으면 header·payload·signature 분리 표시. 만료 여부 확인 | ⬜ |
| 13 | Regex Tester | 정규식 테스터 | `/regex-tester` | 정규식 패턴과 테스트 문자열을 입력하면 매칭 결과 실시간 하이라이트 | ⬜ |
| 14 | Aspect Ratio Calculator | 화면 비율 계산기 | `/aspect-ratio` | 가로·세로 입력 시 비율 산출 및 비율 유지 리사이즈 계산. 주요 비율 프리셋 제공 | ⬜ |

**범례:** ⬜ 미구현 · 🚧 진행 중 · ✅ 완료

---

## 구현 현황 (2026-06-09 기준)

### 코드/아키텍처
- **Next.js 15 App Router + TypeScript + Tailwind v4** 로 구현. 디자인 토큰은
  `app/globals.css` `@theme` 블록에 스펙과 1:1 매핑.
- **다국어 = URL 기반**: KO는 루트(`/json-formatter`), EN은 `/en/json-formatter`.
  각 URL이 서버에서 해당 언어로 렌더 → 양국어 모두 색인 + `hreflang` 연결.
  (localStorage 토글 아님)
- **콘텐츠 레지스트리**: `app/lib/content.ts`에서 공통 카피와 도구별 메타데이터, 단계(`howItWorks`), 예시, 배경 설명, FAQ를 관리한다. 가이드의 구체적인 사용 상황은 `app/lib/tool-guide-context.ts`에 한/영으로 등록한다.
- **UI 마이크로카피**: 공통 라벨은 `app/lib/i18n.tsx`의 `COMMON`, 도구별 라벨과 필요한 모드별 문구는 현지화한 도구 데이터나 로컬 `DICT`에 둔다.
- **FAQ**: 실제 작업 질문을 `ToolSupport`에서 접기/펼치기로 제공한다. `toolJsonLd()`는 화면에 표시하는 `faq`만 `FAQPage`에 포함한다. `content.aeo.what` 은 정의 문장의 단일 출처다 (2026-12-02): 첫 문장이 상세 h1 아래에, 전체가 WebApplication `description` 에 나간다. 도구명으로 시작하는 한 문장 정의로 쓰고, 도구명(`name`)을 바꾸면 함께 고친다. `who`·`how`·`why` 는 색인 품질 검증용 편집 데이터다.
- 도구 클라이언트 컴포넌트는 `app/components/` 에. 페이지(`page.tsx`)는 메타+JSON-LD+컴포넌트를 묶는 얇은 래퍼.
- **공통 레이아웃**: 루트 `layout.tsx` = `SiteHeader` + `<main class="kf-main">`(max 1216px) + `SiteFooter`.
  헤더·푸터는 `usePathname()`으로 언어(`/en` 프리픽스)와 액티브 카테고리를 도출 (`routeLang()` in `lib/i18n`).
- 페이지 헤더는 `PageHead`로 제목·정의 문장(`aeo.what` 첫 문장)·가이드 바로가기를 보여준다. 짧은 `card` 문구는 허브 카드·관련 도구에서만 쓴다. 단계별 가이드와 예시는 작업 영역 아래에 배치한다.
- 레이아웃: 960px 기준 자동 반응형(≥좌우분할/<상하분할). 텍스트 편집기는 모바일 min 240px / max 600px (`field-sizing: content`).

### SEO
- 페이지별 title/description/keywords + `canonical` + `hreflang`(ko/en/x-default) + OpenGraph.
  hreflang 은 언어 기준이라 페이지 메타데이터와 sitemap 이 같은 코드 `ko`·`en`·`x-default`(=KO)를 쓴다 (2026-12-02 통일, `routes.test.ts` 검사).
  관련 도구(`relatedTools`)는 우선순위 도구가 관련 페이지 3곳 이상에서 링크를 받도록 배치한다 (`docs/plans/seo-keyword-review.md`).
- **동적 OG 이미지**: 도구·허브 라우트별 `opengraph-image.tsx`(1200×630 PNG, 빌드 시 정적 생성).
  공통 렌더러 `app/lib/og.tsx`가 레지스트리 `og.title` 소비 (`og.subtitle` 은 og:description).
  한글 폰트는 `app/lib/fonts/NotoSansKR-{Bold,Medium}.ttf` (리포 포함, 빌드 시 로컬 로드)
- JSON-LD: 도구 `WebApplication` + `BreadcrumbList`(홈 > 카테고리 `/?cat=` > 도구) + `FAQPage`(FAQ 보유 시), 허브 `WebSite`+`ItemList`.
  WebApplication `name`·ItemList `name` 은 도구명, `description` 은 정의 문장, `image` 는 라우트 OG 이미지, 통화는 KO KRW·EN USD,
  `dateModified` 는 `verifiedAt` 이 있는 도구만 (근거 없는 날짜는 넣지 않는다). FAQ 리치 결과는 2026-05 종료됐지만 화면 FAQ 와 같은 데이터라 유지한다.
  평점·리뷰(`aggregateRating`)는 실제 후기가 없으므로 넣지 않는다. `llms.txt` 는 효과가 불확실해 두지 않는다 (2026-12-02 결정).
- `sitemap.xml`(공개 도구 페이지 전체 · 양 언어 + alternates) · `robots.txt` 자동 생성
- 구 URL `/tools/slack-timestamp-converter`(±`/en`)는 next.config 영구 리다이렉트로 플랫 URL에 연결
- 구글 서치콘솔(DNS 인증) · 네이버 서치어드바이저(메타태그 `naver-site-verification`) 등록

### 인프라
- **배포**: Vercel (GitHub `joyfive/kitfolio` 연결, main 푸시 시 자동 배포)
- **도메인**: `kitfolio.app` (가비아 구매, 기본 네임서버 + DNS 레코드 A `@`→76.76.21.21 / CNAME `www`→cname.vercel-dns.com)
- **SSL**: Vercel 자동 발급·자동 갱신 (Let's Encrypt)
- 대표 도메인 = apex `kitfolio.app` → 코드의 `SITE.url`과 일치

### 광고 / 분석
- **AdSense**: pub `ca-pub-7537584957079478`. 로더 스크립트(layout) + 확인 메타태그 + `public/ads.txt` 적용.
  광고 단위 컴포넌트 `app/components/AdUnit.tsx` 준비됨 (슬롯 ID만 넣으면 동작, dev는 플레이스홀더).
  **단, AdSense 사이트 승인은 아직 안 받음 → 실제 광고 미노출 상태.**
  (2026-08 "가치가 별로 없는 콘텐츠" 사유로 반려 → 색인 정책·콘텐츠 품질 게이트로 대응)
- **GA4**: `G-BW26VT6W47`. `@next/third-parties` `<GoogleAnalytics>` 로 연동 (GTM 미사용).
- **커스텀 이벤트**: `app/lib/analytics.ts` 의 `trackEvent()` 가 단일 출처 (2026-09-15 도입).
  이름은 전 도구 공통 접두사 `tool_` + 동사이고, 도구 구분은 이벤트 이름이 아니라 `slug`
  파라미터로 한다: `tool_view` · `tool_input` · `tool_run` · `tool_result` · `tool_error` ·
  `tool_download`. 도구가 늘어도 이벤트 이름은 늘지 않는다.
  **파일명·입력 내용·Object URL 등 사용자 데이터를 식별할 수 있는 값은 어떤 파라미터로도
  보내지 않는다.** 용량 같은 수치는 버킷(구간)으로 변환해 보낸다.
  현재 계측된 도구: 사진 용량 줄이기 · 사진 크기 조절·자르기 · 웹접근성 체크리스트 빌더 · 슬랙 메시지 빌더. 다른 도구는 아직 페이지뷰만 수집한다.
  용량은 `fileSizeBucket()` 구간으로만 보낸다(2026-12-03 사진 용량 줄이기의 바이트 합계를 구간으로 바꿈). 계측을 붙이면 그 도구 FAQ 의 "어딘가에 저장되나요?" 답에 집계 항목을 사실대로 적는다.
- **쿠팡 파트너스**: 전역 배너 렌더 **제거됨** (2026-08-18). AdSense 재심사 중에는
  콘텐츠 가치 평가와 무관한 제휴 요소를 전 페이지에 노출하지 않는다.
  `app/components/CoupangBanner.tsx` 는 승인 이후 선택적 재사용을 위해 파일만 보존.
  ⚠️ 다시 켤 경우 **개인정보처리방침의 제3자 서비스 목록에 쿠팡 파트너스를 추가해야 한다.**
- **개인정보처리방침 정합성 원칙**: 실제 사용하는 서비스만 기재한다. 현재 기재 대상은
  Google Analytics · Google AdSense · 웹 폰트 CDN(Google Fonts·jsDelivr) · 호스팅(Vercel).
  "도구에 입력한 콘텐츠는 서버로 전송되지 않는다"와 "사이트 이용 중 아무 통신도 없다"를
  **혼동해서 쓰지 않는다.** GA4 커스텀 이벤트를 새 도구에 붙이거나, localStorage 에 저장하는
  기능을 추가하거나, 새 외부 서비스를 쓰면 방침 2·3항도 함께 개정한다.
- **약관·방침 개정 이력** (2026-10-24 도입): 현행 시행일 `LEGAL_REVISION`(content.ts), 이전 버전은
  `app/lib/legal-archive.ts` 에 당시 문장 그대로 동결. 페이지 상단 개정일자 드롭다운 + 하단 개정 이력,
  이전 버전 URL `/<slug>/<시행일>`(±`/en`, noindex·sitemap 제외). 개정 절차:
  ① 현행 doc 을 archive 맨 앞에 당시 값 그대로 옮김 ② 현행 doc 수정 ③ `LEGAL_REVISION` id·summary 갱신.
  archive 문장은 고치지 않는다. 이용자에게 불리한 약관 변경은 시행 7일 전 게시(약관 제6조).
  현행 2026-11-24 · 이전 2026-10-24 · 2026-08-16 · 2026-07-01.

### 데이터 최신성 (요율·세율 등 외부 기준)
- 기준일에 따라 바뀌는 값은 **연도가 아니라 적용 기간(effectiveFrom/To)** 으로 관리한다.
  4대보험 요율은 1월, 국민연금 기준소득월액은 7월에 개정되어 연도로는 표현 불가.
- 구현: `app/lib/salary/insurance.ts` · `RATE_PERIODS` · `PENSION_BASE_PERIODS` 두 벌 +
  `policyOn(date)`. 계산 엔진(`calculator.ts`)은 `asOf` 기준일만 받고 정책 선택은 위임한다.
- `POLICY_VERIFIED_AT` · `OFFICIAL_SOURCES` 가 출처·검증일의 단일 출처이며,
  `content.ts` 의 salary 레지스트리가 이를 import 해 화면에 표시한다 (중복 기재 금지).
- 2026년 기준: 국민연금 4.75%(총 9.5%) · 건강보험 3.595%(총 7.19%) ·
  장기요양 건강보험료의 13.14% · 고용보험 0.9% ·
  기준소득월액 2026.07~2027.06 하한 41만 / 상한 659만.
- 과거 기간은 지우지 않는다. 지난 시점 기준 확인이 필요할 수 있다.

### 문장부호 규칙

**엠대시(U+2014)와 엔대시(U+2013)는 쓰지 않는다.** 화면 카피·주석·문서 모두 해당.

| 용도 | 사용 |
|---|---|
| 라벨과 설명을 이을 때 | 콜론 `:` |
| 같은 층위 항목 나열 | 가운뎃점 `·` |
| 숫자 범위 | 국문 물결 `1901~2100` · 영문 하이픈 `50-950` |
| 페이지 타이틀 구분 | 파이프 `제목 | Kitfolio` |

`npm test` 의 `typography.test.ts` 가 저장소 전체를 검사한다 (실패 시 파일:줄 출력).

### 검증 · 테스트
```
npm run validate:content   # indexable 도구 콘텐츠 품질 게이트
npm test                   # node --test + tsx (app/lib/**/__tests__/*.test.ts)
npm run gen:tailwind-css   # 텍스트 확대 검사기의 Tailwind 기본 stylesheet 재생성
npm run gen:lunar-table    # 음력 양력 변환기의 한국 음력 표(app/lib/lunar/table.ts) 재생성
```
- 계산 테스트는 **타 계산기와 총액을 하드코딩 비교하지 않는다.**
  각 항목의 공식 산식으로 검증하고, 요율 상수·기간 경계를 따로 검사한다.

---

## 다음 세션 TODO

0. **제품 방향(2026-06-12)과 현행 코드의 갭 해소**
   - [x] `/tools/slack-timestamp-converter` → `/slack-timestamp-converter` 플랫 URL로 이동 (+ next.config 308 영구 리다이렉트, sitemap 자동 갱신)
   - [x] `Tool` 타입에 `targets` 태그 추가 (pm/designer/developer/job-seeker/office-worker/small-business-owner)
   - [x] 도구 페이지에 **Related Tools** 섹션 추가 (`RelatedTools` 컴포넌트: 허브 카드 스타일 재사용)
   - [x] 한/영 도구 상세를 도구 → 사용 가이드 → FAQ → 배경 설명 순서로 통합. 화면에 표시한 FAQ와 구조화 데이터를 일치시킴.
   - [x] `og.subtitle` 필드 + **동적 OG 이미지** (라우트별 `opengraph-image.tsx` → `lib/og.tsx` 헬퍼가 레지스트리 og 값 소비, 1200×630, 허브 포함)
   - [x] 허브·푸터 브랜드 카피를 "knowledge workers" 메시지로 교체
   - [x] 타겟 태그 기반 필터 1단계: 허브 히어로에 직군 필터 칩(`TARGET_LABELS`, URL 아님) 추가.
     → 2026-10-24 폐기: 주제 카테고리(1단) + 작업 태그(2단) 칩으로 대체, `targets` 필드 삭제

0-1. **AdSense Low-value content 대응 (2026-08-18 완료분)**
   - [x] `ready` / `indexable` 분리: sitemap·robots·허브 ItemList JSON-LD 반영 (URL 102 → 60)
   - [x] 초기 indexable 15종 재분류 (중복 계열은 대표 1개만)
   - [x] `validateIndexableTools()` 품질 게이트 + `npm run validate:content`
   - [x] indexable 15종 ko/en 실전 예제·제약사항 작성, guide 없던 5종 가이드 신규 작성
   - [x] 2026 4대보험 요율 수정 + 적용 기간 구조 + 테스트 38개 + 기준일·검증일 UI 표시
   - [x] 전역 쿠팡 파트너스 배너 제거
   - [x] 블로그 author/reviewedAt/sources + BlogPosting author=Person 분리
   - [x] 기존 아티클 3종 개편 (salary-net-pay-korea · growth-rate-explained · ad-metrics-explained)
   - [x] About 운영·검증·수정 정책, 개인정보처리방침 제3자 서비스 정합성
   - [x] `/en` 언어 표기 **부분 대응**: EN 콘텐츠 래퍼(`display:contents`)와 헤더·푸터
     엘리먼트의 `lang="en"` 을 SSR 로 제공. `document.documentElement.lang` 은
     hydration 이후 `SetHtmlLang` effect 가 변경한다.
     ⚠️ **루트 `<html lang>` 자체의 SSR 해결은 아직 아니다**: 초기 HTML 은 `<html lang="ko">`.
     App Router 루트 레이아웃은 경로를 알 수 없어 route group 재구성
     (`app/(ko)/...` · `app/(en)/en/...`)이 필요하며, 라우팅 대규모 변경이라 보류.

1. **AdSense 재심사 신청** → 승인 후 광고 단위(슬롯) 생성 → `<AdUnit slot="..." />` 를 실제 배치
   - 배치 후보: 허브 카테고리 섹션 사이 / 도구 페이지 페이지헤드 아래 / 결과 영역 하단
   - 재심사 전 확인: 색인 대상 16종이 모두 품질 게이트 통과 상태인지 (`npm run validate:content`)
   - 남은 판단 항목: `indexable=false` 21종을 **콘텐츠 차별화 후 승격**할지,
     **URL 통합(리다이렉트)** 할지: 이번 작업에서는 통합하지 않았다
2. **나머지 11개 도구 구현** (우선순위: 검색량 > 구현 난이도 낮음 > 기존 UX 열악)
   - 각 도구: `app/<slug>/page.tsx`(KO) + `app/en/<slug>/page.tsx`(EN) + `app/components/<Tool>.tsx`
   - `/build-tool` 기준으로 한/영 레지스트리와 가이드 상황을 작성하고, `/tool-guide` 로 가이드 도해를 만든 뒤 `ToolGuide`로 가이드·FAQ·배경 설명을 연결하고 `ready: true` 전환
   - 테마: dev=IDE / design=Canvas / text=Clean
3. (선택) 루트 `<html lang>` 의 SSR 해결: `app/(ko)/...` · `app/(en)/en/...` route group
   재구성으로 언어별 루트 레이아웃 분리. 현재는 서브트리 `lang` 만 SSR 로 제공된다.
   전 라우트 이동이 필요하므로 다른 구조 변경과 묶어서 진행하는 편이 낫다.
4. (선택) GA4 ↔ AdSense 연결, 핵심 이벤트(복사·생성 클릭) GA4 커스텀 이벤트 추가
5. (선택) 폰트 CDN → `next/font` 로컬화 (핸드오프 권고)
