# Kitfolio

개발자·디자이너를 위한 무료 웹 도구 모음. 공개 도구의 입력값은 브라우저 안에서 처리합니다.
SEO에 최적화된 단일 도메인과 서브패스 구조입니다.

> Claude Design 핸드오프(HTML/CSS/JS 프로토타입)를 Next.js(App Router) + Tailwind v4로
> 옮긴 초안입니다.

## 기술 스택

- **Next.js 15** (App Router): 폴더명이 곧 URL 서브패스 (`app/json-formatter` → `/json-formatter`)
- **TypeScript**
- **Tailwind CSS v4**: `app/globals.css`의 `@theme` 블록에 디자인 토큰을 1:1 매핑
- **URL 기반 다국어(i18n)**: KO는 루트, EN은 `/en` 프리픽스. 각 URL이 서버에서 해당
  언어로 렌더되어 양국어 모두 색인됨 + `hreflang` 연결
- Vercel 배포 대상

## SEO 구조

- **콘텐츠 단일 출처**: `app/lib/content.ts` 한 파일에 페이지별 **제목 / 설명 / 키워드**를
  KO·EN로 모아두고 → 메타데이터·화면 카피·JSON-LD·허브 검색 색인에 모두 재사용.
  텍스트 수정은 이 파일만 고치면 됩니다.
- **메타데이터**: 페이지별 title/description/keywords + `canonical` + `hreflang`(ko/en/x-default) + OpenGraph
- **구조화 데이터(JSON-LD)**: 도구=`WebApplication`, 허브=`WebSite`+`ItemList`
- `sitemap.xml`(양 언어 + alternates) · `robots.txt` 자동 생성
- **색인 정책: `ready` 와 `indexable` 분리**:
  `ready` 는 "도구를 쓸 수 있는가"(허브 목록·검색·관련 도구 노출),
  `indexable` 은 "검색 랜딩 페이지로 낼 품질이 확보됐는가"(sitemap·robots·허브 ItemList).
  `indexable=false` 도구도 **페이지는 정상 동작하고 UI에 그대로 노출되며**,
  sitemap에서 빠지고 `robots: noindex, follow` 만 적용됩니다.
  동일 컴포넌트·동일 구조의 파생 페이지는 계열별 대표 1개만 색인합니다.
- **콘텐츠 품질 게이트**: `indexable=true` 는 `validateIndexableTools()` 의 조건
  (guide 2섹션 · examples · limitations · faq · relatedTools · og, **ko/en 양쪽**)을
  통과해야 합니다. 글자 수가 아니라 필수 콘텐츠 구조의 존재 여부로 판정합니다.

## 구현된 기능 (도구 39종)

각 도구는 KO(루트)·EN(`/en`) 양 언어로 서버 렌더되며, 메타데이터·JSON-LD·OG·FAQ와 상세 설명을
`app/lib/content.ts` 레지스트리에서 관리합니다. 가이드의 사용 상황은 `app/lib/tool-guide-context.ts`에 둡니다. 허브(`/`, `/en`)는 전체 도구의
검색·필터·디스커버리 진입점입니다.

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

## 디렉토리 구조

```
app/
├── layout.tsx              # 루트(KO) 레이아웃 + 폰트 + LangProvider
├── globals.css             # Tailwind v4 @theme 토큰 + 컴포넌트/페이지 CSS
├── page.tsx                # 허브 (/)
├── json-formatter/page.tsx # /json-formatter  (얇은 래퍼: 메타 + JSON-LD + 컴포넌트)
├── css-gradient/page.tsx
├── character-counter/page.tsx
├── en/                     # EN 서브트리 (lang=en 주입)
│   ├── layout.tsx
│   ├── page.tsx            # /en
│   └── <tool>/page.tsx     # /en/<tool>
├── sitemap.ts · robots.ts  # SEO
├── lib/
│   ├── content.ts          # ★ 페이지 콘텐츠 단일 출처 (제목/설명/키워드 KO·EN)
│   └── i18n.tsx            # LangProvider · useT (URL 기반)
└── components/
    ├── Hub.tsx             # 허브 (검색·카테고리·즐겨찾기)
    ├── JsonFormatter.tsx · CssGradient.tsx · CharacterCounter.tsx
    ├── SiteHeader.tsx      # 도구 페이지 공통 헤더
    ├── LangToggle.tsx      # KO/EN 토글 (로케일 URL 이동)
    ├── SetHtmlLang.tsx     # /en 에서 documentElement.lang 보정 (hydration 이후)
    ├── JsonLd.tsx          # 구조화 데이터 주입
    └── useBodyTheme.ts     # 페이지별 body 배경 테마
```

## 개발

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 프로덕션 빌드

npm test                  # 계산 로직 테스트 (node --test + tsx)
npm run validate:content  # indexable 도구 콘텐츠 품질 게이트 (실패 시 exit 1)
```

- 테스트는 `app/lib/**/__tests__/*.test.ts` 를 실행합니다. 계산 검증은 타 계산기와
  총액을 비교하지 않고 **각 항목의 공식 산식**과 요율 상수·적용 기간 경계를 직접 확인합니다.
- 요율·세율처럼 기준일에 따라 바뀌는 데이터는 연도가 아니라 **적용 기간
  (`effectiveFrom`/`effectiveTo`)** 으로 관리합니다 (`app/lib/salary/insurance.ts`).

## 디자인 시스템 메모

- 컬러/폰트 토큰은 스펙의 `@theme` 토큰명(`--color-blue-primary-700` 등)을 그대로 사용
- 레이아웃은 **960px 기준 자동 반응형** (이상 좌우분할 · 미만 상하분할): 토글 없이 시스템 판단
- 도구 상세는 공통 헤더 → 작업 영역 → 사용 가이드 → FAQ → 배경 설명 순서로 배치합니다. 신규 도구는 [`/build-tool` 스킬](.claude/skills/build-tool/SKILL.md)과 [상세 페이지 콘텐츠 설계](docs/plans/tool-page-content-design.md)를 따릅니다.
- 폰트(Pretendard·Inter·JetBrains Mono)는 현재 CDN 로드: 핸드오프 권고대로 추후 로컬 폰트
  (`next/font`)로 교체 권장
