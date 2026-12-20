/* ============================================================
   이미지 프롬프트 생성기: 프롬프트 조립 엔진

   용도 프리셋과 입력값을 정해진 순서의 라벨 줄로 조립한다.
   AI 를 부르지 않는다. 같은 입력이면 항상 같은 문장이 나온다.

   줄 순서 (작성 공식): 요청 → 주제 → 사용처 → 보는 사람 → 스타일 → 구도
   → 색 → 비율 → 글자 → 참고 이미지 → 피할 것
   ============================================================ */

export type PromptLang = "ko" | "en";
type L = Record<PromptLang, string>;

export const RATIO_IDS = ["1:1", "4:5", "9:16", "16:9", "1.91:1"] as const;
export type RatioId = (typeof RATIO_IDS)[number];

export const RATIOS: Record<RatioId, { w: number; h: number; label: L }> = {
  "1:1": { w: 1080, h: 1080, label: { ko: "1:1 정사각형", en: "1:1 square" } },
  "4:5": { w: 1080, h: 1350, label: { ko: "4:5 세로", en: "4:5 portrait" } },
  "9:16": { w: 1080, h: 1920, label: { ko: "9:16 세로 전체 화면", en: "9:16 full-screen portrait" } },
  "16:9": { w: 1920, h: 1080, label: { ko: "16:9 가로", en: "16:9 landscape" } },
  "1.91:1": { w: 1200, h: 630, label: { ko: "1.91:1 링크 공유", en: "1.91:1 link preview" } },
};

export const COMPOSITION_IDS = ["center", "three-quarter", "top-down", "closeup", "wide", "copy-space"] as const;
export type CompositionId = (typeof COMPOSITION_IDS)[number];

export const COMPOSITIONS: Record<CompositionId, { label: L; phrase: L }> = {
  center: {
    label: { ko: "정면 가운데", en: "Front, centered" },
    phrase: { ko: "대상을 정면에서 화면 가운데에 둡니다", en: "the subject faces the camera in the center of the frame" },
  },
  "three-quarter": {
    label: { ko: "3/4 각도", en: "Three-quarter angle" },
    phrase: { ko: "대상을 비스듬한 3/4 각도에서 보여 줍니다", en: "the subject is shown from a three-quarter angle" },
  },
  "top-down": {
    label: { ko: "위에서 내려다보기", en: "Top-down" },
    phrase: { ko: "바로 위에서 내려다본 평면 구도로 배치합니다", en: "a flat top-down view from directly above" },
  },
  closeup: {
    label: { ko: "가까이 클로즈업", en: "Close-up" },
    phrase: { ko: "대상을 가까이 잡아 질감이 보이게 합니다", en: "a close-up that shows the texture of the subject" },
  },
  wide: {
    label: { ko: "넓은 장면", en: "Wide scene" },
    phrase: { ko: "주변 공간이 함께 보이는 넓은 장면으로 담습니다", en: "a wide shot that shows the surrounding space" },
  },
  "copy-space": {
    label: { ko: "문구 자리 비우기", en: "Space for text" },
    phrase: {
      ko: "대상을 한쪽에 두고 반대쪽은 문구를 얹을 수 있게 비워 둡니다",
      en: "the subject sits on one side and the other side is left empty for text",
    },
  },
};

type Style = { id: string; label: L; phrase: L };

export type Preset = {
  id: string;
  label: L;
  /** 첫 줄 요청 문장 */
  task: L;
  ratio: RatioId;
  composition: CompositionId;
  styles: Style[];
  /** 프리셋이 늘 붙이는 피할 것 */
  avoid: L;
  /** 생성 후 확인할 것 */
  checks: L[];
  /** 입력 예시 (placeholder) */
  sample: { subject: L; purpose: L; audience: L };
};

export const PRESETS: Preset[] = [
  {
    id: "product",
    label: { ko: "제품 광고 사진", en: "Product ad photo" },
    task: { ko: "제품 광고 사진을 1장 만들어 주세요.", en: "Create one product advertising photo." },
    ratio: "4:5",
    composition: "three-quarter",
    styles: [
      {
        id: "studio",
        label: { ko: "스튜디오 촬영", en: "Studio shot" },
        phrase: {
          ko: "실제 촬영한 상업 광고 사진, 부드러운 소프트박스 조명과 자연스러운 바닥 그림자, 정돈된 단색 배경",
          en: "a real commercial studio photograph with soft box lighting, a natural contact shadow and a clean plain background",
        },
      },
      {
        id: "lifestyle",
        label: { ko: "생활 속 연출", en: "Lifestyle scene" },
        phrase: {
          ko: "제품을 실제로 쓰는 생활 공간 속 사진, 창으로 들어오는 자연광, 과하지 않은 소품",
          en: "a lifestyle photograph of the product in use, natural window light and a few understated props",
        },
      },
      {
        id: "dark",
        label: { ko: "어두운 고급 연출", en: "Dark premium" },
        phrase: {
          ko: "어두운 배경에 좁은 스포트라이트, 표면의 반사와 질감을 살린 고급 광고 사진",
          en: "a premium advertising photograph on a dark background with a narrow spotlight that brings out reflections and texture",
        },
      },
      {
        id: "render",
        label: { ko: "3D 렌더", en: "3D render" },
        phrase: {
          ko: "매끈한 3D 제품 렌더, 부드러운 전역 조명, 단순한 기하학 받침대",
          en: "a smooth 3D product render with soft global illumination and a simple geometric pedestal",
        },
      },
    ],
    avoid: { ko: "실물과 다른 제품 모양이나 라벨, 워터마크", en: "changes to the product's real shape or label, watermarks" },
    checks: [
      { ko: "제품 모양·라벨·색이 실물과 같은지 원본 사진과 나란히 비교하세요.", en: "Compare the product's shape, label and color side by side with the original photo." },
      { ko: "실물에 없는 구성품·성분·효과를 암시하는 장면이 없는지 확인하세요.", en: "Check that nothing suggests parts, ingredients or effects the real product does not have." },
      { ko: "가격·인증·후기 숫자가 들어갔다면 실제 정보인지 확인하세요.", en: "If prices, certifications or review numbers appear, confirm they are real." },
    ],
    sample: {
      subject: { ko: "유리병에 담긴 콜드브루 커피", en: "a cold brew coffee in a glass bottle" },
      purpose: { ko: "쇼핑몰 상세페이지 첫 화면", en: "the top of an online store product page" },
      audience: { ko: "출근길에 커피를 사는 20~30대 직장인", en: "office workers in their 20s and 30s who buy coffee on the way to work" },
    },
  },
  {
    id: "poster",
    label: { ko: "포스터·행사 키비주얼", en: "Poster or event visual" },
    task: { ko: "포스터 이미지를 1장 만들어 주세요.", en: "Create one poster image." },
    ratio: "4:5",
    composition: "copy-space",
    styles: [
      {
        id: "swiss",
        label: { ko: "그리드 타이포", en: "Grid typography" },
        phrase: {
          ko: "엄격한 격자 위에 산세리프 타이포와 단순한 도형을 배치한 그래픽 포스터",
          en: "a graphic poster with sans-serif type and simple shapes on a strict grid",
        },
      },
      {
        id: "editorial",
        label: { ko: "잡지 화보", en: "Editorial" },
        phrase: {
          ko: "잡지 표지 같은 에디토리얼 레이아웃, 큰 사진 한 장과 절제된 제목",
          en: "an editorial magazine-cover layout with one large photo and a restrained title",
        },
      },
      {
        id: "retro",
        label: { ko: "레트로 인쇄", en: "Retro print" },
        phrase: {
          ko: "오래된 실크스크린 인쇄 느낌, 제한된 색 수와 종이 질감",
          en: "an old screen-print look with a limited number of colors and paper texture",
        },
      },
      {
        id: "minimal",
        label: { ko: "미니멀", en: "Minimal" },
        phrase: {
          ko: "넓은 여백과 중심 요소 하나만 둔 미니멀 포스터",
          en: "a minimal poster with generous white space and a single focal element",
        },
      },
    ],
    avoid: { ko: "기존 유명 포스터를 따라 한 구성, 읽기 어려운 장식 글자", en: "layouts copied from well-known posters, decorative lettering that is hard to read" },
    checks: [
      { ko: "행사명·날짜·장소가 실제 정보와 같은지 확인하세요.", en: "Check that the event name, date and venue match the real details." },
      { ko: "최종 문구는 디자인 도구에서 다시 얹는 편이 정확합니다.", en: "Setting the final text again in a design tool is more accurate." },
      { ko: "특정 작가·포스터와 지나치게 닮지 않았는지 확인하세요.", en: "Check that it does not closely resemble a specific artist or poster." },
    ],
    sample: {
      subject: { ko: "겨울밤 야외 재즈 공연", en: "an outdoor jazz concert on a winter night" },
      purpose: { ko: "행사 안내 포스터", en: "an event poster" },
      audience: { ko: "동네 주민과 가족 단위 관객", en: "local residents and families" },
    },
  },
  {
    id: "logo",
    label: { ko: "로고 시안", en: "Logo concepts" },
    task: { ko: "로고 시안 3개를 한 장에 나란히 보여 주세요.", en: "Show three logo concepts side by side in one image." },
    ratio: "1:1",
    composition: "center",
    styles: [
      {
        id: "symbol",
        label: { ko: "기하학 심볼", en: "Geometric symbol" },
        phrase: {
          ko: "단순한 기하학 도형으로 만든 심볼, 흑백으로도 알아볼 수 있는 또렷한 실루엣",
          en: "a symbol built from simple geometric shapes with a clear silhouette that still reads in black and white",
        },
      },
      {
        id: "wordmark",
        label: { ko: "글자 로고", en: "Wordmark" },
        phrase: {
          ko: "브랜드 이름 글자만으로 만든 워드마크, 작은 크기에서도 읽히는 굵기와 자간",
          en: "a wordmark made only from the brand name, with weight and spacing that stay legible at small sizes",
        },
      },
      {
        id: "mascot",
        label: { ko: "캐릭터", en: "Mascot" },
        phrase: {
          ko: "단순하고 기억하기 쉬운 오리지널 캐릭터, 또렷한 윤곽선과 2~3가지 색",
          en: "a simple, memorable original character with clean outlines and two or three colors",
        },
      },
      {
        id: "emblem",
        label: { ko: "엠블럼", en: "Emblem" },
        phrase: {
          ko: "원형이나 방패 틀 안에 상징과 이름을 담은 엠블럼",
          en: "an emblem that holds a symbol and the name inside a circle or shield frame",
        },
      },
    ],
    avoid: { ko: "기존 브랜드 로고와 닮은 모양, 복잡한 그라데이션과 그림자", en: "shapes resembling existing brand logos, complex gradients and shadows" },
    checks: [
      { ko: "브랜드 이름 철자가 정확한지 확인하세요.", en: "Check that the brand name is spelled correctly." },
      { ko: "쓰기 전에 비슷한 상표가 있는지 따로 검색하세요.", en: "Search for similar trademarks before you use it." },
      { ko: "생성 이미지는 픽셀 이미지이니 인쇄·확대용은 벡터로 다시 그리세요.", en: "Generated images are pixels, so redraw the logo as a vector for print and large sizes." },
    ],
    sample: {
      subject: { ko: "동네 빵집 '밀담'의 로고", en: "a logo for a neighborhood bakery called Mildam" },
      purpose: { ko: "간판과 포장 스티커", en: "the shop sign and packaging stickers" },
      audience: { ko: "아침에 빵을 사러 오는 주민", en: "residents who stop by for bread in the morning" },
    },
  },
  {
    id: "portrait",
    label: { ko: "프로필 사진", en: "Profile portrait" },
    task: { ko: "인물 프로필 사진을 1장 만들어 주세요.", en: "Create one profile portrait." },
    ratio: "4:5",
    composition: "center",
    styles: [
      {
        id: "studio",
        label: { ko: "스튜디오 프로필", en: "Studio headshot" },
        phrase: {
          ko: "단색 배경 앞 스튜디오 프로필 사진, 얼굴에 고르게 닿는 부드러운 조명, 자연스러운 피부 질감",
          en: "a studio headshot in front of a plain backdrop, soft even light on the face and natural skin texture",
        },
      },
      {
        id: "natural",
        label: { ko: "자연광", en: "Natural light" },
        phrase: {
          ko: "창가 자연광 아래 편안한 표정의 인물 사진, 흐릿한 실내 배경",
          en: "a relaxed portrait in natural window light with a softly blurred indoor background",
        },
      },
      {
        id: "cinematic",
        label: { ko: "영화 장면", en: "Cinematic" },
        phrase: {
          ko: "영화 한 장면 같은 인물 사진, 한쪽에서 들어오는 조명과 깊은 그림자",
          en: "a cinematic portrait with light from one side and deep shadows",
        },
      },
      {
        id: "film",
        label: { ko: "필름 카메라", en: "Film camera" },
        phrase: {
          ko: "필름 카메라로 찍은 듯한 인물 사진, 은은한 입자와 따뜻한 색감",
          en: "a portrait that looks shot on film, with subtle grain and warm color",
        },
      },
    ],
    avoid: { ko: "얼굴형·이목구비를 바꾸는 과한 보정, 실제와 다른 나이 표현", en: "heavy retouching that changes face shape or features, an age that differs from reality" },
    checks: [
      { ko: "참고 사진을 줬다면 얼굴 특징이 유지됐는지 원본과 비교하세요.", en: "If you attached a photo, compare it with the original to check that the facial features were kept." },
      { ko: "다른 사람의 사진은 본인 동의를 받은 경우에만 쓰세요.", en: "Use someone else's photo only with their consent." },
      { ko: "실제 촬영처럼 오해될 수 있는 곳에는 생성 이미지임을 밝히세요.", en: "Where it could be mistaken for a real photo, say that it is generated." },
    ],
    sample: {
      subject: { ko: "회색 니트를 입은 30대 강사", en: "a lecturer in their 30s wearing a gray knit sweater" },
      purpose: { ko: "강의 소개 페이지 프로필", en: "a profile photo for a course page" },
      audience: { ko: "강의를 고르는 수강생", en: "students choosing a course" },
    },
  },
  {
    id: "thumbnail",
    label: { ko: "영상 썸네일", en: "Video thumbnail" },
    task: { ko: "영상 썸네일을 1장 만들어 주세요.", en: "Create one video thumbnail." },
    ratio: "16:9",
    composition: "copy-space",
    styles: [
      {
        id: "bold",
        label: { ko: "강한 대비", en: "High contrast" },
        phrase: {
          ko: "채도가 높고 대비가 강한 사진, 작은 화면에서도 눈에 띄는 단순한 배경",
          en: "a saturated, high-contrast photo with a simple background that stands out on a small screen",
        },
      },
      {
        id: "cinematic",
        label: { ko: "영화 장면", en: "Cinematic" },
        phrase: {
          ko: "영화 스틸컷 같은 장면, 낮은 채도와 극적인 조명",
          en: "a scene like a film still, with muted color and dramatic light",
        },
      },
      {
        id: "illustration",
        label: { ko: "일러스트", en: "Illustration" },
        phrase: {
          ko: "굵은 선과 평면 색의 일러스트, 핵심 사물 하나를 크게",
          en: "a flat-color illustration with bold lines and one key object drawn large",
        },
      },
    ],
    avoid: { ko: "작은 글자, 영상 내용과 다른 과장된 장면", en: "small text, exaggerated scenes that do not match the video" },
    checks: [
      { ko: "휴대폰 목록 크기로 줄여도 주제와 문구가 읽히는지 보세요.", en: "Shrink it to phone list size and check that the subject and text still read." },
      { ko: "영상에 없는 장면이나 결과를 약속하지 않는지 확인하세요.", en: "Check that it does not promise scenes or results the video does not have." },
      { ko: "오른쪽 아래 재생 시간 표시에 가려질 요소가 없는지 확인하세요.", en: "Make sure nothing important sits under the duration badge in the bottom-right corner." },
    ],
    sample: {
      subject: { ko: "노트북 앞에서 엑셀 표를 정리하는 손", en: "hands organizing a spreadsheet on a laptop" },
      purpose: { ko: "업무 팁 영상 썸네일", en: "a thumbnail for a work tips video" },
      audience: { ko: "야근을 줄이고 싶은 직장인", en: "office workers who want to stop working late" },
    },
  },
  {
    id: "sns",
    label: { ko: "카드뉴스 표지", en: "Social carousel cover" },
    task: { ko: "SNS 카드뉴스 첫 장 이미지를 만들어 주세요.", en: "Create the first slide of a social media carousel." },
    ratio: "4:5",
    composition: "copy-space",
    styles: [
      {
        id: "flat",
        label: { ko: "평면 일러스트", en: "Flat illustration" },
        phrase: {
          ko: "평면 일러스트와 둥근 도형, 밝고 깨끗한 배경",
          en: "a flat illustration with rounded shapes on a bright, clean background",
        },
      },
      {
        id: "photo",
        label: { ko: "사진 + 제목", en: "Photo and title" },
        phrase: {
          ko: "주제를 보여 주는 사진 한 장 위에 큰 제목을 얹은 표지",
          en: "a cover with one photo that shows the topic and a large title on top",
        },
      },
      {
        id: "type",
        label: { ko: "글자 중심", en: "Type only" },
        phrase: {
          ko: "단색 배경에 큰 제목만 둔 글자 중심 표지",
          en: "a type-led cover with only a large title on a solid background",
        },
      },
    ],
    avoid: { ko: "작은 글씨로 채운 본문, 출처 없는 통계 수치", en: "small body text filling the slide, statistics without a source" },
    checks: [
      { ko: "피드에서 가장자리가 잘려도 핵심 문구가 가운데에 남는지 보세요.", en: "Check that the key text stays in the center if the feed crops the edges." },
      { ko: "숫자·통계는 원본 자료와 대조하세요.", en: "Check numbers and statistics against the source." },
      { ko: "여러 장을 만들 때는 장마다 문구를 나눠 따로 요청하세요.", en: "For several slides, request each one separately with its own text." },
    ],
    sample: {
      subject: { ko: "연말정산 전에 챙길 서류 5가지", en: "five documents to gather before the year-end tax settlement" },
      purpose: { ko: "인스타그램 카드뉴스 첫 장", en: "the first slide of an Instagram carousel" },
      audience: { ko: "처음 연말정산을 하는 사회초년생", en: "first-year employees doing their first tax settlement" },
    },
  },
  {
    id: "og",
    label: { ko: "링크 공유 이미지", en: "Link preview image" },
    task: { ko: "웹페이지 링크 공유 이미지를 1장 만들어 주세요.", en: "Create one link preview image for a web page." },
    ratio: "1.91:1",
    composition: "center",
    styles: [
      {
        id: "card",
        label: { ko: "제목 카드", en: "Title card" },
        phrase: {
          ko: "단색 배경 가운데 큰 제목과 작은 로고만 둔 깔끔한 카드",
          en: "a clean card with a large title and a small logo centered on a solid background",
        },
      },
      {
        id: "photo",
        label: { ko: "대표 사진", en: "Hero photo" },
        phrase: {
          ko: "페이지 내용을 보여 주는 사진 한 장, 가운데에 시선이 모이는 구성",
          en: "one photo that shows what the page is about, with the focus in the center",
        },
      },
      {
        id: "illustration",
        label: { ko: "일러스트", en: "Illustration" },
        phrase: {
          ko: "페이지 주제를 상징하는 단순한 평면 일러스트",
          en: "a simple flat illustration that symbolizes the page topic",
        },
      },
    ],
    avoid: { ko: "가장자리에 붙은 글자, 작은 글씨", en: "text near the edges, small type" },
    checks: [
      { ko: "카드가 작게 줄어도 제목이 읽히는지 보세요.", en: "Check that the title still reads when the card is shown small." },
      { ko: "정사각형으로 잘려도 핵심이 가운데에 남는지 확인하세요.", en: "Check that the key element stays in the center if it is cropped to a square." },
      { ko: "올리기 전에 OG 미리보기 테스트로 플랫폼별 카드를 확인하세요.", en: "Before publishing, check each platform's card in the Open Graph Preview Tester." },
    ],
    sample: {
      subject: { ko: "가계부 정리법을 소개하는 블로그 글", en: "a blog post about organizing a household budget" },
      purpose: { ko: "카카오톡·X에 공유되는 링크 카드", en: "the link card shown when shared on messengers and X" },
      audience: { ko: "월급 관리를 시작하는 사람", en: "people starting to manage their salary" },
    },
  },
];

export function presetOf(id: string): Preset {
  return PRESETS.find((p) => p.id === id) ?? PRESETS[0];
}

export type PromptInput = {
  preset: string;
  subject: string;
  purpose?: string;
  audience?: string;
  style?: string;
  composition?: CompositionId;
  colors?: string[];
  ratio?: RatioId;
  text?: string;
  reference?: boolean;
  avoid?: string;
};

const HEX = /^#[0-9a-f]{6}$/i;

export function normalizeHex(v: string): string | null {
  let s = v.trim();
  if (!s) return null;
  if (!s.startsWith("#")) s = `#${s}`;
  if (/^#[0-9a-f]{3}$/i.test(s)) s = `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  return HEX.test(s) ? s.toUpperCase() : null;
}

function clean(v?: string) {
  return (v ?? "").replace(/\s+/g, " ").trim();
}

/** 줄 단위로 나누고 빈 줄을 버린다 (문구는 줄바꿈을 살린다) */
function textLines(v?: string) {
  return (v ?? "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function ratioLabel(id: RatioId, lang: PromptLang) {
  const r = RATIOS[id];
  return `${r.label[lang]} (${r.w}×${r.h}px)`;
}

/** 주제가 비어 있으면 빈 문자열 */
export function buildPrompt(input: PromptInput, lang: PromptLang): string {
  const subject = clean(input.subject);
  if (!subject) return "";
  const p = presetOf(input.preset);
  const style = p.styles.find((s) => s.id === input.style) ?? p.styles[0];
  const comp = COMPOSITIONS[input.composition ?? p.composition];
  const ratio = input.ratio ?? p.ratio;
  const colors = (input.colors ?? []).map(normalizeHex).filter((c): c is string => !!c);
  const lines = textLines(input.text);
  const purpose = clean(input.purpose);
  const audience = clean(input.audience);
  const avoid = clean(input.avoid);
  const ko = lang === "ko";

  const out: string[] = [p.task[lang], ""];
  out.push(`${ko ? "주제" : "Subject"}: ${subject}`);
  if (purpose) out.push(`${ko ? "사용처" : "Used for"}: ${purpose}`);
  if (audience) out.push(`${ko ? "보는 사람" : "Audience"}: ${audience}`);
  out.push(`${ko ? "스타일" : "Style"}: ${style.phrase[lang]}`);
  out.push(`${ko ? "구도" : "Composition"}: ${comp.phrase[lang]}`);
  if (colors.length) {
    out.push(
      ko
        ? `색: ${colors.join(", ")} 위주로 쓰고 다른 색은 줄여 주세요.`
        : `Colors: build the palette around ${colors.join(", ")} and keep other colors to a minimum.`,
    );
  }
  out.push(`${ko ? "비율" : "Aspect ratio"}: ${ratioLabel(ratio, lang)}`);
  if (lines.length) {
    out.push(
      ko
        ? "글자: 아래 문구만 철자와 줄바꿈 그대로 넣고, 다른 글자는 넣지 마세요."
        : "Text: include only the text below, with the exact spelling and line breaks, and no other text.",
    );
    for (const l of lines) out.push(`"${l}"`);
  } else {
    out.push(
      ko ? "글자: 이미지 안에 글자·숫자·로고를 넣지 마세요." : "Text: do not put any letters, numbers or logos in the image.",
    );
  }
  if (input.reference) {
    out.push(
      ko
        ? "참고 이미지: 첨부한 이미지 속 대상의 모양·색·라벨을 바꾸지 말고 그대로 유지해 주세요."
        : "Reference image: keep the shape, colors and label of the subject in the attached image exactly as they are.",
    );
  }
  out.push(`${ko ? "피할 것" : "Avoid"}: ${[p.avoid[lang], avoid].filter(Boolean).join(", ")}`);
  return out.join("\n");
}

/** 첫 결과를 한두 요소씩 고칠 때 붙여 넣는 수정 요청 */
export function followUps(input: PromptInput, lang: PromptLang): string[] {
  const p = presetOf(input.preset);
  const lines = textLines(input.text);
  const ko = lang === "ko";
  const other = RATIO_IDS.find((r) => r !== (input.ratio ?? p.ratio) && r !== "1.91:1") ?? "1:1";
  const list = [
    ko
      ? "구도와 색은 그대로 두고 배경만 [원하는 배경]으로 바꿔 주세요."
      : "Keep the composition and colors, and change only the background to [new background].",
    ko
      ? "다른 요소는 그대로 두고 조명만 [더 밝게 / 더 어둡게 / 따뜻하게] 바꿔 주세요."
      : "Keep everything else, and change only the lighting to be [brighter / darker / warmer].",
    ko
      ? `같은 장면을 ${ratioLabel(other, lang)} 비율로 다시 만들어 주세요. 대상이 잘리지 않게 해 주세요.`
      : `Recreate the same scene at ${ratioLabel(other, lang)} without cropping the subject.`,
  ];
  if (lines.length) {
    const quoted = lines.map((l) => `"${l}"`).join(" / ");
    list.splice(
      1,
      0,
      ko
        ? `다른 요소는 그대로 두고 글자만 ${quoted} 로 철자를 정확히 고쳐 주세요.`
        : `Keep everything else, and correct only the text to read exactly ${quoted}.`,
    );
  }
  return list;
}

/** 생성 후 확인할 것: 프리셋 항목 + 입력에 따라 붙는 항목 */
export function checklist(input: PromptInput, lang: PromptLang): string[] {
  const p = presetOf(input.preset);
  const list = p.checks.map((c) => c[lang]);
  const ko = lang === "ko";
  if (textLines(input.text).length) {
    list.unshift(
      ko ? "넣은 문구의 철자·띄어쓰기·숫자를 한 글자씩 대조하세요." : "Check the spelling, spacing and numbers in your text letter by letter.",
    );
  }
  if ((input.colors ?? []).some((c) => normalizeHex(c)) && textLines(input.text).length) {
    list.push(
      ko ? "글자색과 배경색의 명도대비가 충분한지 확인하세요." : "Check that the text and background colors have enough contrast.",
    );
  }
  return list;
}
