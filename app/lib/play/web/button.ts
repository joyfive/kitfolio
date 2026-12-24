/* 플레이그라운드 버튼. 움직임 값은 영상과 같은 값이다.
   라이브러리 이름과 라이선스는 2026-12-24 npm 등록 정보로 확인했다. */
import type { PlayEpisode } from "./types";

const MOTION = "https://motion.dev/docs/react";

export const BUTTON: PlayEpisode = {
  slug: "button",
  topic: "버튼",
  heading: "버튼 마이크로인터랙션 12종",
  lead: "직접 눌러 보고, 마음에 드는 움직임을 프롬프트, 스킬, 라이브러리로 내 프로젝트에 적용하세요.",
  seo: {
    title: "버튼 마이크로인터랙션 12종 | 눌러 보고 프롬프트 복사",
    description: "버튼 마이크로인터랙션 12종을 화면에서 바로 눌러 봅니다. 요소마다 정확한 명칭, 쓸 만한 라이브러리, AI에게 줄 프롬프트를 함께 담았습니다.",
  },
  ogTitle: "버튼 마이크로인터랙션 12종",
  ruler: {
    label: "누를 때 크기",
    from: 1,
    to: 0.85,
    step: 0.01,
    answer: 0.97,
    tolerance: 0.001,
    say: {
      answer: "3%만 줄이세요.",
      near: "거의 다 왔습니다. 0.97에 맞춰 보세요.",
      weak: "안 움직이는 버튼, 이렇게 하면 안 됩니다.",
      strong: "이렇게 많이 줄여도 안 됩니다.",
    },
  },
  items: [
    {
      id: "press",
      name: "눌림과 그림자",
      tag: "액티브(:active)",
      summary: "누르는 순간 버튼이 살짝 작아지고 그림자가 줄어듭니다. 모든 버튼에 기본으로 넣는 반응입니다.",
      hint: "버튼을 누르고, 아래 자를 움직여 크기를 바꿔 보세요.",
      terms: [
        { en: ":active", ko: "누르는 동안만 적용되는 CSS 상태입니다." },
        { en: "pressed state", ko: "눌림 상태. 디자인 시스템에서 가장 흔한 이름입니다." },
        { en: "tactile button", ko: "눌리는 느낌이 나는 버튼을 부르는 말입니다." },
      ],
      prompt:
        "버튼을 누르는 동안 크기를 0.97로 줄이고, 아래로 3px 내리면서 그림자도 함께 줄여 줘. 160ms 동안 ease-out으로 움직이고, 손을 떼면 원래대로 돌아오게 해 줘. 움직임 줄이기 설정을 켠 사람에게는 크기 변화를 빼고 색만 바꿔 줘.",
      made: "CSS의 :active와 transition만으로 만들 수 있습니다.",
      libs: [{ name: "Motion", use: "whileTap", url: MOTION }],
      tips: [
        "화면 폭을 가득 채우는 큰 버튼은 3%도 크게 보입니다. 0.98까지 올려도 좋습니다.",
        "width와 height 대신 transform을 쓰세요. 주변 요소가 밀리지 않습니다.",
      ],
    },
    {
      id: "stepper",
      name: "펼쳐지는 수량",
      tag: "스테퍼(stepper)",
      summary: "담기 버튼이 그 자리에서 수량 조절로 바뀝니다. 담은 뒤에 할 일을 화면 이동 없이 이어 줍니다.",
      hint: "담기를 누른 다음 더하기와 빼기를 눌러 보세요.",
      terms: [
        { en: "stepper", ko: "더하기와 빼기로 수량을 바꾸는 부품입니다." },
        { en: "morphing button", ko: "버튼이 다른 모양의 부품으로 바뀌는 움직임입니다." },
      ],
      prompt:
        "담기 버튼을 누르면 같은 자리, 같은 폭에서 빼기 버튼, 수량, 더하기 버튼으로 바뀌게 해 줘. 두 버튼은 가운데에서 양 끝으로 300ms 동안 ease-out으로 벌어지며 0.5배에서 1배로 커지게 해 줘. 숫자는 350ms 동안 위아래로 굴러가고, 수량이 0이 되면 다시 담기로 돌아오게 해 줘. 바뀐 수량은 스크린리더도 읽게 해 줘.",
      made: "두 상태를 같은 상자에 겹쳐 두고 CSS transition으로 바꿨습니다.",
      libs: [
        { name: "Motion", use: "layout 애니메이션", url: MOTION },
        { name: "NumberFlow", use: "굴러가는 숫자", url: "https://number-flow.barvian.me" },
      ],
      tips: [
        "버튼 폭은 그대로 두세요. 폭이 바뀌면 다음 버튼의 위치를 다시 찾아야 합니다.",
        "펼친 뒤 키보드 초점을 더하기 버튼으로 옮겨야 이어서 조작할 수 있습니다.",
      ],
    },
    {
      id: "load-done",
      name: "로딩에서 완료",
      tag: "로딩 버튼(loading button)",
      summary: "버튼이 원으로 줄어 기다림을 보여 주고, 끝나면 펼쳐지며 결과를 말합니다. 주문이나 저장처럼 한 번만 눌러야 하는 곳에 씁니다.",
      hint: "주문하기를 누르고 끝날 때까지 지켜보세요.",
      terms: [
        { en: "loading button", ko: "진행 표시가 들어 있는 버튼입니다." },
        { en: "morphing button", ko: "폭과 모양이 이어지며 다음 상태로 바뀌는 버튼입니다." },
        { en: "stateful button", ko: "대기, 진행, 완료 상태를 스스로 보여 주는 버튼입니다." },
      ],
      prompt:
        "주문하기 버튼을 누르면 280ms 동안 원으로 줄어들고 그 안에서 로딩 표시가 돌게 해 줘. 요청이 끝나면 300ms 동안 원래 폭으로 펼치면서 체크를 그리고 '주문했습니다'를 보여 줘. 두 움직임 모두 ease-in-out으로 하고, 진행하는 동안에는 다시 눌러도 요청을 한 번만 보내 줘. 실패하면 원래 버튼으로 돌아가고 이유를 글로 알려 줘.",
      made: "버튼 폭과 SVG 선을 CSS transition으로 움직였습니다.",
      libs: [{ name: "Motion", use: "AnimatePresence, layout", url: MOTION }],
      tips: [
        "1초 안에 끝나는 일이라면 원으로 줄이지 말고 바로 결과를 보여 주세요.",
        "진행하는 동안 버튼을 disabled로 바꾸면 키보드 초점을 잃을 수 있습니다. aria-disabled를 쓰고 중복 요청을 막으세요.",
      ],
    },
    {
      id: "heart",
      name: "터지는 하트",
      tag: "좋아요 버튼(like button)",
      summary: "좋아요를 켤 때만 하트가 튀고 조각이 퍼집니다. 가벼운 축하가 어울리는 곳에 씁니다.",
      hint: "하트를 눌러 켜고, 한 번 더 눌러 꺼 보세요.",
      terms: [
        { en: "like button", ko: "켜고 끄는 좋아요 버튼입니다." },
        { en: "particle burst", ko: "조각이 사방으로 퍼지는 효과입니다." },
      ],
      prompt:
        "좋아요를 켜면 하트가 0.8배에서 1배로 튀듯이 커지고, 작은 조각 14개가 750ms 동안 사방으로 퍼지며 사라지게 해 줘. 하트는 살짝 넘쳤다가 돌아오는 스프링으로 움직여 줘. 끌 때는 조각 없이 색만 조용히 빼 줘. 움직임 줄이기 설정을 켠 사람에게는 색만 바꿔 줘.",
      made: "조각 14개를 CSS keyframes로 움직였습니다.",
      libs: [
        { name: "canvas-confetti", use: "조각이 많을 때", url: "https://github.com/catdad/canvas-confetti" },
        { name: "Motion", use: "spring", url: MOTION },
      ],
      tips: [
        "취소할 때까지 축하하지 마세요. 켤 때만 터져야 합니다.",
        "색만으로 켜짐을 알리지 말고 하트 안을 채우고 aria-pressed도 함께 바꾸세요.",
      ],
    },
    {
      id: "progress",
      name: "차오르는 진행률",
      tag: "프로그레스 버튼(progress button)",
      summary: "버튼이 왼쪽부터 차오르고, 글자색이 경계에서 함께 바뀝니다. 내려받기처럼 진행률을 알 수 있는 일에 씁니다.",
      hint: "영수증 받기를 누르고 글자색이 바뀌는 경계를 보세요.",
      terms: [
        { en: "progress button", ko: "진행률을 버튼 면으로 보여 주는 버튼입니다." },
        { en: "clip-path text reveal", ko: "글자색이 경계에서 나뉘어 보이는 기법입니다." },
      ],
      prompt:
        "버튼을 누르면 진행률에 맞춰 왼쪽부터 진한 색이 차오르게 해 줘. 연한 버튼 위에 진한 버튼을 겹치고 clip-path로 잘라서, 글자색도 차오르는 경계에서 정확히 바뀌게 해 줘. '받는 중 42%'처럼 숫자를 함께 보여 주고, 끝나면 '영수증을 받았습니다'로 바꿔 줘. 스크린리더에는 progressbar로 알려 줘.",
      made: "같은 버튼 두 장을 겹치고 위쪽을 CSS clip-path로 잘랐습니다.",
      libs: [{ name: "Radix Progress", use: "진행률 접근성", url: "https://www.radix-ui.com/primitives/docs/components/progress" }],
      tips: [
        "가짜로 차오르게 하지 마세요. 진행률을 모르면 돌아가는 로딩 표시가 정직합니다.",
        "숫자 폭이 흔들리지 않게 tabular-nums를 켜세요.",
      ],
    },
    {
      id: "hold-delete",
      name: "길게 눌러 지우기",
      tag: "롱프레스(long press)",
      summary: "끝까지 누르고 있어야 실행됩니다. 되돌릴 수 없는 일을 실수로 누르지 않게 막아 줍니다.",
      hint: "버튼을 끝까지 누르고 있어 보세요. 중간에 떼면 취소됩니다.",
      terms: [
        { en: "long press", ko: "길게 누르기 동작 자체를 부르는 말입니다." },
        { en: "hold to confirm", ko: "누르고 있는 시간을 확인으로 삼는 방식입니다." },
      ],
      prompt:
        "지우기 버튼을 850ms 동안 누르고 있어야 실행되게 해 줘. 누르는 동안 버튼은 0.98배로 줄고, 왼쪽부터 빨간색이 일정한 속도로 차오르게 해 줘. 중간에 손을 떼면 200ms 만에 빠르게 되돌아가고 취소되게 해 줘. 스페이스와 엔터를 누르고 있어도 똑같이 동작하고, 짧게 누르면 '계속 누르고 있어야 지워집니다'라고 알려 줘.",
      made: "CSS clip-path와 타이머로 만들었습니다.",
      libs: [
        { name: "use-long-press", use: "길게 누르기 감지", url: "https://www.npmjs.com/package/use-long-press" },
        { name: "Motion", use: "누르는 동안의 진행", url: MOTION },
      ],
      tips: [
        "차오를 때는 일정한 속도로, 돌아갈 때는 더 빠르게 움직여야 손을 뗀 것이 바로 느껴집니다.",
        "누르고 있기 어려운 사람도 있습니다. 확인 창이나 되돌리기를 함께 제공하세요.",
      ],
    },
    {
      id: "slide-pay",
      name: "밀어서 결제",
      tag: "스와이프 버튼(swipe button)",
      summary: "손잡이를 끝까지 밀어야 결제됩니다. 돈이 나가는 순간을 손으로 한 번 더 확인하게 합니다.",
      hint: "손잡이를 오른쪽 끝까지 밀어 보세요. 손잡이를 두 번 눌러도 됩니다.",
      terms: [
        { en: "swipe button", ko: "같은 부품을 부르는 다른 이름입니다." },
        { en: "slide to confirm", ko: "밀어서 확정하는 방식입니다." },
      ],
      prompt:
        "손잡이를 오른쪽 끝까지 밀면 결제되는 버튼을 만들어 줘. 손잡이는 손을 그대로 따라오고, 지나온 자리는 색이 채워지고, 안내 글자는 서서히 사라지게 해 줘. 85%를 넘기지 못하고 놓으면 튕기듯 처음으로 돌아가게 해 줘. 끝까지 밀면 손잡이 안에 300ms 동안 체크를 그려 줘. 밀지 못하는 사람을 위해 손잡이를 두 번 누르거나 엔터를 눌러도 결제되게 해 줘.",
      made: "Pointer Events로 손을 따라가고 CSS transition으로 되돌렸습니다.",
      libs: [{ name: "Motion", use: "drag, dragConstraints", url: MOTION }],
      tips: [
        "밀기만 되게 만들지 마세요. WCAG 2.2는 끌기 없이 누르기만으로도 조작할 수 있게 하라고 요구합니다.",
        "세로 스크롤과 부딪히지 않게 touch-action: pan-y를 주세요.",
      ],
    },
    {
      id: "glow",
      name: "따라오는 빛",
      tag: "스포트라이트 보더(spotlight border)",
      summary: "커서를 따라 테두리의 빛이 조금 늦게 움직입니다. 어두운 화면에서 가장 중요한 버튼 하나에만 씁니다.",
      hint: "버튼 위에서 커서를 움직이거나 손가락으로 문질러 보세요.",
      terms: [
        { en: "spotlight border", ko: "빛이 테두리를 비추며 따라오는 효과입니다." },
        { en: "cursor glow", ko: "커서 주변이 밝아지는 효과를 넓게 부르는 말입니다." },
      ],
      prompt:
        "어두운 배경의 버튼에서 커서를 따라 테두리의 빛이 움직이게 해 줘. 커서 위치를 중심으로 둥근 빛을 radial-gradient로 그리고, 빛은 커서보다 120ms 정도 늦게 부드럽게 따라오게 해 줘. 휴대폰에서는 손가락을 문지르면 따라오게 하고, 커서가 없을 때는 빛이 한쪽에 머물게 해 줘. 움직임 줄이기 설정을 켠 사람에게는 빛을 고정해 줘.",
      made: "커서 위치를 CSS 변수로 넘겨 radial-gradient를 옮겼습니다.",
      libs: [{ name: "Motion", use: "useSpring, useMotionTemplate", url: MOTION }],
      tips: [
        "한 화면에 하나만 쓰세요. 모든 버튼이 빛나면 중요한 버튼이 사라집니다.",
        "빛이 지나가도 글자와 배경의 대비는 4.5:1 이상을 지키세요.",
      ],
    },
    {
      id: "text-roll",
      name: "굴러가는 글자",
      tag: "텍스트 롤(text roll)",
      summary: "커서를 올리면 글자가 한 자씩 위로 굴러가고 같은 글자가 올라옵니다. 소개 페이지의 대표 버튼에 어울립니다.",
      hint: "버튼에 커서를 올리거나 한 번 눌러 보세요.",
      terms: [
        { en: "text roll", ko: "글자가 굴러 바뀌는 효과입니다." },
        { en: "stagger", ko: "여러 요소를 조금씩 늦게 시작하는 방법입니다." },
      ],
      prompt:
        "버튼에 커서를 올리면 글자가 한 자씩 위로 굴러 올라가고 아래에서 같은 글자가 올라오게 해 줘. 한 글자는 360ms 동안 ease-out으로 움직이고, 다음 글자는 25ms씩 늦게 시작해 줘. 버튼 크기는 바뀌지 않게 하고, 스크린리더에는 문장을 한 번만 읽어 줘. 움직임 줄이기 설정을 켠 사람에게는 배경색만 바꿔 줘.",
      made: "글자마다 두 장을 겹쳐 CSS keyframes로 굴렸습니다.",
      libs: [
        { name: "Motion", use: "stagger", url: MOTION },
        { name: "GSAP", use: "SplitText", url: "https://gsap.com/docs/v3/Plugins/SplitText/" },
      ],
      tips: [
        "글자를 나누면 스크린리더가 한 자씩 읽을 수 있습니다. 나눈 글자는 aria-hidden으로 숨기고 원래 문장을 따로 두세요.",
        "자주 누르는 업무 화면에서는 빼세요. 볼 때마다 기다리게 됩니다.",
      ],
    },
    {
      id: "arrow-nudge",
      name: "밀리는 화살표",
      tag: "아이콘 넛지(icon nudge)",
      summary: "글자는 그대로 있고 화살표만 갈 방향으로 살짝 움직입니다. 다음 화면으로 넘어가는 버튼에 씁니다.",
      hint: "버튼에 커서를 올리거나 한 번 눌러 보세요.",
      terms: [
        { en: "icon nudge", ko: "아이콘만 살짝 밀리는 움직임입니다." },
        { en: "arrow hover", ko: "화살표가 반응하는 버튼을 찾을 때 쓰는 말입니다." },
      ],
      prompt:
        "버튼에 커서를 올리면 글자는 그대로 두고 화살표만 오른쪽으로 5px 밀리게 해 줘. 200ms 동안 ease-out으로 움직이고, 커서를 떼면 돌아오게 해 줘. 휴대폰에서는 누를 때 같은 움직임을 보여 줘. 버튼 폭은 바뀌지 않게 하고, 움직임 줄이기 설정을 켠 사람에게는 화살표를 고정해 줘.",
      made: "CSS transform과 transition만 썼습니다.",
      libs: [{ name: "Tailwind CSS", use: "group-hover:translate-x-1", url: "https://tailwindcss.com/docs/hover-focus-and-other-states" }],
      tips: [
        "화살표 방향은 실제로 갈 방향과 같아야 합니다. 뒤로 가는 버튼이라면 왼쪽으로 밀어 주세요.",
        "글자까지 함께 움직이면 읽기 어렵습니다. 아이콘만 움직이세요.",
      ],
    },
    {
      id: "copy-done",
      name: "복사 완료",
      tag: "복사 피드백(copy feedback)",
      summary: "복사 아이콘이 체크로 바뀌었다가 돌아옵니다. 따로 알림을 띄우지 않아도 누른 자리에서 결과를 알 수 있습니다.",
      hint: "주문 번호 복사를 눌러 보세요. 체험용이라 실제로 복사하지는 않습니다.",
      terms: [
        { en: "copy feedback", ko: "복사가 됐다고 알려 주는 반응입니다." },
        { en: "icon swap", ko: "아이콘이 다른 아이콘으로 바뀌는 움직임입니다." },
      ],
      prompt:
        "복사 버튼을 누르면 복사 아이콘이 작아지며 사라지고 그 자리에 체크가 나타나게 해 줘. 바뀌는 시간은 200ms, 글자는 '복사했습니다'로 바꾸고 1.6초 뒤에 원래대로 돌려 줘. 글자가 바뀌어도 버튼 폭은 그대로 두고, 스크린리더에도 복사했다고 알려 줘. 복사에 실패하면 체크를 보여 주지 말고 직접 선택해 달라고 안내해 줘.",
      made: "아이콘 두 개를 겹쳐 두고 CSS transition으로 바꿨습니다.",
      libs: [
        { name: "Motion", use: "AnimatePresence", url: MOTION },
        { name: "Sonner", use: "버튼 밖에서 알릴 때", url: "https://sonner.emilkowal.ski" },
      ],
      tips: [
        "실제로 복사된 다음에 체크를 보여 주세요. 누르자마자 바꾸면 실패해도 성공처럼 보입니다.",
        "두 문구를 겹쳐 두고 긴 쪽에 폭을 맞추면 버튼이 흔들리지 않습니다.",
      ],
    },
    {
      id: "shake",
      name: "흔들리는 오류",
      tag: "셰이크(shake animation)",
      summary: "쓸 수 없는 순간에 버튼이 짧게 고개를 젓고, 바로 아래에 이유를 글로 알려 줍니다.",
      hint: "쿠폰 쓰기를 눌러 보세요.",
      terms: [
        { en: "shake animation", ko: "좌우로 짧게 흔들리는 움직임입니다." },
        { en: "error feedback", ko: "실패를 알려 주는 반응을 넓게 부르는 말입니다." },
      ],
      prompt:
        "실행할 수 없을 때 버튼을 좌우로 6px씩 세 번, 모두 320ms 안에 짧게 흔들어 줘. 흔들림은 갈수록 작아지게 해 줘. 버튼 바로 아래에 '기한이 지난 쿠폰입니다'처럼 이유를 글로 보여 주고 스크린리더도 읽게 해 줘. 다시 누르면 처음부터 흔들리게 하고, 움직임 줄이기 설정을 켠 사람에게는 글만 보여 줘.",
      made: "CSS keyframes 하나로 만들었습니다.",
      libs: [{ name: "Motion", use: "useAnimate", url: MOTION }],
      tips: [
        "흔들기만 하면 왜 안 되는지 알 수 없습니다. 이유를 꼭 글로 적으세요.",
        "길고 크게 흔들면 혼내는 느낌이 납니다. 0.3초 안팎에서 끝내세요.",
      ],
    },
  ],
  notes: [
    {
      heading: "왜 3%만 줄이나요",
      body: [
        "버튼이 전혀 움직이지 않으면 눌렸는지 알 수 없어 한 번 더 누르게 됩니다. 반대로 0.85까지 줄이면 글자까지 작아져 버튼이 도망가는 것처럼 보입니다. 0.97은 눈에 거슬리지 않으면서 손끝의 반응이 느껴지는 크기입니다.",
        "0.97은 법칙이 아니라 출발점입니다. 디자인 엔지니어 에밀 코발스키도 누를 때의 크기로 0.97을 권합니다. 작은 아이콘 버튼은 조금 더 줄이고, 화면 폭을 채우는 버튼은 0.98까지 올려 가며 눈으로 맞추세요.",
      ],
    },
    {
      heading: "프롬프트를 잘 쓰는 법",
      body: [
        "프롬프트를 붙여 넣을 때 지금 쓰는 기술과 바꿀 버튼을 앞에 한 줄로 적어 주세요. 예를 들어 'React와 Tailwind를 쓰고 있어. 장바구니 화면의 담기 버튼에 적용해 줘.'라고 적으면 됩니다.",
        "결과가 어색하면 '더 자연스럽게'보다 숫자를 바꾸는 편이 빠릅니다. 160ms를 200ms로, 0.97을 0.98로 바꿔 달라고 말하세요.",
      ],
    },
  ],
  faq: [
    {
      question: "디자이너도 이 프롬프트를 쓸 수 있나요?",
      answer: "네. 코드를 몰라도 AI 코딩 도구나 화면 제작 도구에 그대로 붙여 넣을 수 있게 썼습니다. 개발자에게 움직임을 설명할 때는 명칭과 숫자를 함께 전달하면 됩니다.",
    },
    {
      question: "여기 나온 라이브러리를 꼭 설치해야 하나요?",
      answer: "아니요. 이 화면의 버튼은 모두 별도 움직임 라이브러리 없이 만들었습니다. 이미 쓰고 있는 라이브러리가 있거나 스프링, 끌기, 순차 등장을 여러 화면에서 쓴다면 소개한 라이브러리가 편합니다.",
    },
    {
      question: "움직임을 줄이는 설정은 왜 넣나요?",
      answer: "화면의 움직임 때문에 어지러움을 느끼는 사람이 있습니다. 기기의 움직임 줄이기 설정을 켜면 이 화면의 예시도 크기 변화와 흔들림을 빼고 색과 글자로만 알려 줍니다.",
    },
  ],
  sources: [
    { label: "Emil Kowalski, 7 Practical Animation Tips", url: "https://emilkowal.ski/ui/7-practical-animation-tips" },
    { label: "W3C, WCAG 2.2 Dragging Movements 해설", url: "https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements" },
  ],
  skill: {
    name: "button-interactions",
    example: "장바구니 버튼에 로딩에서 완료를 적용해 줘",
    description: "웹 버튼에 눌림, 로딩, 완료, 오류 같은 마이크로인터랙션을 넣거나 다듬을 때 사용합니다. 버튼 12종의 값과 예외를 담고 있습니다.",
  },
};
