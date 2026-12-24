/* 플레이그라운드 카드. 움직임 값은 영상과 같은 값이다.
   라이브러리 이름과 라이선스는 2026-12-24 npm 등록 정보로 확인했다. */
import type { PlayEpisode } from "./types";

const MOTION = "https://motion.dev/docs/react";

export const CARD: PlayEpisode = {
  slug: "card",
  topic: "카드",
  heading: "카드 마이크로인터랙션 12종",
  lead: "직접 만져 보고, 마음에 드는 움직임을 프롬프트, 스킬, 라이브러리로 내 프로젝트에 적용하세요.",
  seo: {
    title: "카드 UI 인터랙션 12종 | 만져 보고 프롬프트 복사",
    description: "순차 등장, 기울기, 뒤집기처럼 카드에 쓰는 움직임 12종을 직접 만져 봅니다. 요소마다 명칭과 라이브러리, AI에게 줄 프롬프트를 담았습니다.",
  },
  ogTitle: "카드 마이크로인터랙션 12종",
  ruler: {
    label: "카드 사이 간격",
    from: 0,
    to: 0.2,
    step: 0.01,
    answer: 0.05,
    tolerance: 0.001,
    unit: "초",
    nearSteps: 2,
    say: {
      answer: "한 장씩 조금만 늦추세요.",
      near: "이 정도도 괜찮습니다. 0.05초에서 시작해 보세요.",
      weak: "한꺼번에 띄우면 안 됩니다.",
      strong: "너무 천천히 띄워도 안 됩니다.",
    },
  },
  items: [
    {
      id: "appear",
      name: "하나씩 등장",
      tag: "스태거(stagger)",
      summary: "카드가 0.05초씩 늦게 올라와 읽는 순서를 알려 줍니다. 목록이나 추천 화면이 처음 열릴 때 씁니다.",
      hint: "다시 보기를 누르고, 아래 자를 움직여 간격을 바꿔 보세요.",
      terms: [
        { en: "stagger", ko: "여러 요소를 조금씩 늦게 시작하는 방법입니다. 가장 널리 쓰는 이름입니다." },
        { en: "staggered entrance", ko: "그중에서도 화면에 처음 나타날 때를 콕 집어 부르는 말입니다." },
      ],
      prompt:
        "카드 목록이 처음 나타날 때 한 장씩 순서대로 등장하게 해 줘. 카드마다 24px 아래에서 올라오며 투명도를 0에서 1로 바꾸고, 360ms 동안 ease-out으로 움직여 줘. 다음 카드는 50ms씩 늦게 시작해 줘. 카드가 많으면 처음 여섯 장까지만 늦추고 나머지는 함께 보여 줘. 등장하는 중에도 카드를 누를 수 있게 하고, 움직임 줄이기 설정을 켠 사람에게는 이동 없이 보여 줘.",
      made: "CSS keyframes에 카드 순서만큼 animation-delay를 줬습니다.",
      libs: [
        { name: "Motion", use: "stagger", url: MOTION },
        { name: "AutoAnimate", use: "목록이 바뀔 때", url: "https://auto-animate.formkit.com" },
      ],
      tips: [
        "카드가 20장이면 마지막 카드는 1초 뒤에 나옵니다. 화면에 보이는 몇 장까지만 늦추세요.",
        "뒤로 가기로 돌아온 화면에서는 다시 재생하지 마세요. 이미 본 목록을 또 기다리게 됩니다.",
      ],
    },
    {
      id: "lift",
      name: "손끝에서 떠오르기",
      tag: "호버(:hover)",
      summary: "커서를 올리거나 누르면 카드가 살짝 떠오르고 그림자가 깊어집니다. 누를 수 있는 카드라는 신호입니다.",
      hint: "카드에 커서를 올리거나 손가락으로 눌러 보세요.",
      terms: [
        { en: ":hover", ko: "커서를 올리고 있는 동안 적용되는 CSS 상태입니다." },
        { en: "hover lift", ko: "커서를 올리면 떠오르는 움직임입니다." },
        { en: "elevation", ko: "그림자로 높이를 표현하는 개념입니다. 디자인 시스템 문서에서 자주 봅니다." },
      ],
      prompt:
        "카드에 커서를 올리면 위로 8px 떠오르고 1.03배로 커지면서 그림자가 깊어지게 해 줘. 220ms 동안 ease-out으로 움직이고 커서를 떼면 돌아오게 해 줘. 휴대폰에서는 누르는 동안, 키보드에서는 초점이 왔을 때 같은 반응을 보여 줘. 커서가 있는 기기에서만 hover를 적용하고, 움직임 줄이기 설정을 켠 사람에게는 그림자만 바꿔 줘.",
      made: "CSS transform과 box-shadow를 transition으로 움직였습니다.",
      libs: [
        { name: "Motion", use: "whileHover", url: MOTION },
        { name: "Tailwind CSS", use: "hover:-translate-y-2", url: "https://tailwindcss.com/docs/hover-focus-and-other-states" },
      ],
      tips: [
        "누를 수 없는 카드는 떠오르지 않아야 합니다. 떠오르면 누를 수 있다고 믿습니다.",
        "휴대폰에서 hover가 남아 있지 않도록 @media (hover: hover) 안에 넣으세요.",
      ],
    },
    {
      id: "tilt",
      name: "기울어지는 카드",
      tag: "3D 틸트(3D tilt)",
      summary: "손끝을 따라 카드가 기울고 빛이 지나갑니다. 한 장을 특별하게 보여 줄 때만 씁니다.",
      hint: "카드 위에서 커서나 손가락을 움직여 보세요. 키보드 화살표로도 기울일 수 있습니다.",
      terms: [
        { en: "3D tilt", ko: "포인터 위치에 따라 기울어지는 카드입니다." },
        { en: "glare effect", ko: "기울기에 맞춰 표면에 빛이 지나가는 효과입니다." },
      ],
      prompt:
        "카드 위에서 포인터를 움직이면 그 방향으로 카드가 기울게 해 줘. 좌우는 최대 22도, 위아래는 최대 12도로 하고, 움직이는 동안에는 지연 없이 바로 따라오게 해 줘. 기울기에 맞춰 흰빛이 비스듬히 지나가고 그림자도 함께 보이게 해 줘. 포인터가 떠나면 300ms 동안 ease-out으로 반듯하게 돌아오게 해 줘. 움직임 줄이기 설정을 켠 사람에게는 기울이지 말고 빛만 움직여 줘.",
      made: "포인터 위치를 CSS 변수로 넘겨 rotateX와 rotateY를 바꿨습니다.",
      libs: [
        { name: "react-parallax-tilt", use: "기울기와 빛", url: "https://mkosir.github.io/react-parallax-tilt" },
        { name: "Motion", use: "useMotionValue", url: MOTION },
      ],
      tips: [
        "글을 읽어야 하는 카드에는 쓰지 마세요. 기울어진 글자는 읽기 어렵습니다.",
        "기울어지는 카드 자신이 아니라 움직이지 않는 바깥 상자에서 포인터 위치를 재세요. 안 그러면 가장자리에서 떨립니다.",
      ],
    },
    {
      id: "expand",
      name: "상세 화면으로 펼쳐지기",
      tag: "공유 요소 전환(shared element)",
      summary: "누른 카드가 그대로 커져 상세 화면이 됩니다. 어디서 왔는지 잃어버리지 않게 해 줍니다.",
      hint: "카드를 하나 누르고, 닫기를 눌러 제자리로 돌아가는지 보세요.",
      terms: [
        { en: "shared element", ko: "두 화면이 같은 요소를 이어받는 전환입니다." },
        { en: "container transform", ko: "머티리얼 디자인에서 부르는 이름입니다." },
      ],
      prompt:
        "카드를 누르면 그 카드의 자리와 크기에서 시작해 화면 폭으로 펼쳐지며 상세 화면이 되게 해 줘. 450ms 동안 ease-in-out으로 움직이고, 모서리 둥글기도 함께 0으로 줄여 줘. 펼쳐진 뒤 본문은 300ms 동안 아래에서 올라오고, 줄마다 70ms씩 늦게 시작해 줘. 닫으면 원래 카드 자리로 돌아가게 해 줘. 열면 키보드 초점을 닫기 버튼으로, 닫으면 눌렀던 카드로 옮기고 Esc로도 닫히게 해 줘.",
      made: "누른 카드의 위치와 크기를 재서 CSS transition으로 넓혔습니다.",
      libs: [
        { name: "Motion", use: "layoutId", url: MOTION },
        { name: "View Transition API", use: "브라우저 기본 기능", url: "https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API" },
      ],
      tips: [
        "닫을 때 엉뚱한 곳으로 사라지면 연결이 끊깁니다. 열 때와 같은 길로 돌아가세요.",
        "사진과 제목처럼 두 화면에 모두 있는 것만 이어 주고, 나머지는 나중에 나타나게 하세요.",
      ],
    },
    {
      id: "flip",
      name: "뒤집어 일정 보기",
      tag: "플립 카드(flip card)",
      summary: "카드를 뒤집으면 뒷면에 짧은 정보가 나옵니다. 앞면은 사진, 뒷면은 일정처럼 짝이 분명할 때 씁니다.",
      hint: "카드를 눌러 뒤집고, 한 번 더 눌러 되돌려 보세요.",
      terms: [
        { en: "flip card", ko: "세로축을 중심으로 뒤집히는 카드입니다." },
        { en: "backface-visibility", ko: "뒤집힌 면을 숨기는 CSS 속성입니다." },
      ],
      prompt:
        "카드를 누르면 세로축으로 180도 뒤집혀 뒷면이 보이게 해 줘. 550ms 동안 ease-in-out으로 움직이고, 누르는 순간 0.97배로 살짝 줄어들게 해 줘. 앞면에는 사진과 도시 이름, 뒷면에는 날짜별 일정을 넣어 줘. 커서를 올렸을 때가 아니라 눌렀을 때 뒤집고, 보이지 않는 면은 스크린리더에서도 숨겨 줘. 움직임 줄이기 설정을 켠 사람에게는 회전 대신 서서히 바꿔 줘.",
      made: "두 면을 겹치고 CSS rotateY와 backface-visibility를 썼습니다.",
      libs: [{ name: "Motion", use: "animate rotateY", url: MOTION }],
      tips: [
        "꼭 봐야 하는 정보를 뒷면에 숨기지 마세요. 뒤집을 수 있다는 것을 모르는 사람이 많습니다.",
        "두 면의 크기를 같게 맞추세요. 크기가 다르면 뒤집을 때 주변이 밀립니다.",
      ],
    },
    {
      id: "swipe-save",
      name: "밀어서 찜하기",
      tag: "스와이프 액션(swipe action)",
      summary: "카드를 옆으로 밀면 뒤에 숨은 하트가 차오르고 찜이 됩니다. 목록을 빠르게 훑으며 고를 때 편합니다.",
      hint: "카드를 오른쪽으로 밀어 보세요. 하트를 눌러도 됩니다.",
      terms: [
        { en: "swipe action", ko: "목록의 줄을 밀어 실행하는 동작입니다." },
        { en: "swipe to save", ko: "밀어서 저장하는 경우를 부르는 말입니다." },
      ],
      prompt:
        "목록의 카드를 오른쪽으로 밀면 뒤에 하트가 보이고, 94px 넘게 밀고 놓으면 찜이 되게 해 줘. 94px를 넘는 순간 배경이 진한 색으로 바뀌고 하트가 채워지게 해 줘. 그 뒤로는 카드가 뻑뻑하게 조금만 더 밀리게 해 줘. 놓으면 살짝 튕기며 400ms 안에 제자리로 돌아오고, 카드 위의 하트가 튀듯이 채워지게 해 줘. 밀지 못하는 사람을 위해 카드 위 하트를 눌러도 똑같이 찜이 되게 해 줘.",
      made: "Pointer Events로 손을 따라가고 CSS transition으로 되돌렸습니다.",
      libs: [
        { name: "Motion", use: "drag=\"x\"", url: MOTION },
        { name: "@use-gesture/react", use: "밀기 감지", url: "https://use-gesture.netlify.app" },
      ],
      tips: [
        "밀기는 눈에 보이지 않는 기능입니다. 같은 일을 하는 버튼을 항상 함께 두세요.",
        "화면 왼쪽 끝에서 미는 동작은 휴대폰의 뒤로 가기와 겹칩니다. 카드에 여백을 두세요.",
      ],
    },
    {
      id: "stack",
      name: "쌓인 카드 넘기기",
      tag: "카드 스택(card stack)",
      summary: "맨 위 카드를 옆으로 날리면 뒤 카드가 앞으로 나옵니다. 하나씩 집중해서 고르게 할 때 씁니다.",
      hint: "카드를 양옆으로 밀거나 다음 카드를 눌러 보세요.",
      terms: [
        { en: "card stack", ko: "카드를 겹쳐 쌓은 모양입니다." },
        { en: "swipeable cards", ko: "밀어서 넘기는 카드 묶음을 찾을 때 쓰는 말입니다." },
      ],
      prompt:
        "카드를 겹쳐 쌓고 맨 위 카드를 옆으로 밀면 넘어가게 해 줘. 뒤 카드는 한 장마다 14px 아래로, 7%씩 작게 보여 줘. 미는 동안 카드는 손을 따라오며 조금씩 기울고, 70px 넘게 밀고 놓으면 420ms 동안 ease-in-out으로 22도까지 돌며 화면 밖으로 나가게 해 줘. 덜 밀면 제자리로 돌아오게 해 줘. 뒤 카드는 350ms 동안 ease-out으로 한 칸씩 앞으로 나오게 해 줘. 밀지 않아도 넘길 수 있게 다음 버튼도 넣어 줘.",
      made: "카드의 순서를 CSS transform으로 바꿔 쌓았습니다.",
      libs: [
        { name: "Swiper", use: "EffectCards", url: "https://swiperjs.com" },
        { name: "Motion", use: "drag, AnimatePresence", url: MOTION },
      ],
      tips: [
        "여러 장을 비교해야 하는 화면에는 맞지 않습니다. 비교할 때는 목록이나 표가 낫습니다.",
        "실수로 넘긴 카드로 돌아갈 방법을 주세요. 되돌리기 버튼 하나면 됩니다.",
      ],
    },
    {
      id: "reorder",
      name: "끌어서 순서 바꾸기",
      tag: "드래그 앤 드롭(drag and drop)",
      summary: "든 카드가 살짝 떠오르고, 나머지가 비켜서며 자리를 만듭니다. 일정이나 할 일의 순서를 바꿀 때 씁니다.",
      hint: "오른쪽 손잡이를 끌어 보세요. 손잡이를 누른 다음 옮길 자리의 손잡이를 눌러도 됩니다.",
      terms: [
        { en: "drag and drop", ko: "요소를 끌어서 다른 자리에 놓는 동작입니다." },
        { en: "drag to reorder", ko: "끌어서 순서를 바꾸는 동작입니다." },
        { en: "sortable list", ko: "순서를 바꿀 수 있는 목록입니다. 라이브러리를 찾을 때 이 말을 쓰세요." },
      ],
      prompt:
        "목록의 손잡이를 잡고 끌면 순서가 바뀌게 해 줘. 든 카드는 160ms 동안 1.03배로 커지고 -1.2도 기울며 그림자가 생기게 해 줘. 다른 카드는 200ms 동안 ease-out으로 비켜서며 들어갈 자리를 미리 보여 줘. 놓으면 빈자리에 맞춰 들어가고 번호도 다시 매겨 줘. 손잡이에 초점을 두고 위아래 화살표를 눌러도 옮겨지게 하고, 끌지 못하는 사람을 위해 눌러서 옮기는 방법도 넣어 줘. 옮긴 결과는 스크린리더에도 알려 줘.",
      made: "Pointer Events로 자리를 계산하고 CSS transform으로 옮겼습니다.",
      libs: [
        { name: "dnd-kit", use: "sortable", url: "https://github.com/clauderic/dnd-kit" },
        { name: "Motion", use: "Reorder", url: MOTION },
      ],
      tips: [
        "카드 전체를 잡게 하면 휴대폰에서 스크롤과 부딪힙니다. 손잡이를 따로 두세요.",
        "WCAG 2.2는 끌기 없이도 같은 일을 할 수 있게 하라고 요구합니다. 누르기만으로 옮기는 길이 필요합니다.",
      ],
    },
    {
      id: "fly-to-bag",
      name: "보관함으로 날아가기",
      tag: "플라이 투 카트(fly to cart)",
      summary: "담은 카드가 작아지며 보관함 아이콘으로 날아갑니다. 담겼다는 것과 어디서 찾는지를 함께 알려 줍니다.",
      hint: "보관함에 담기를 누르고 오른쪽 위 아이콘을 보세요.",
      terms: [
        { en: "fly to cart", ko: "장바구니로 날아가는 효과입니다. 쇼핑 화면에서 가장 흔한 이름입니다." },
        { en: "add to cart animation", ko: "담기 움직임을 넓게 찾을 때 쓰는 말입니다." },
      ],
      prompt:
        "담기 버튼을 누르면 카드의 복사본이 보관함 아이콘으로 날아가게 해 줘. 600ms 동안 살짝 휘어진 길을 따라 움직이고, 가면서 0.08배까지 작아지게 해 줘. 도착하는 순간에 보관함 숫자를 1 올리고 아이콘을 1.18배로 한 번 튕겨 줘. 원래 카드는 제자리에 그대로 두고, 날아가는 동안에도 다시 담을 수 있게 해 줘. 담은 개수는 스크린리더에도 알려 줘. 움직임 줄이기 설정을 켠 사람에게는 숫자만 바꿔 줘.",
      made: "가로와 세로 움직임의 속도를 다르게 줘서 CSS keyframes로 길을 휘게 했습니다.",
      libs: [
        { name: "Motion", use: "layoutId, animate", url: MOTION },
        { name: "GSAP", use: "MotionPath", url: "https://gsap.com/docs/v3/Plugins/MotionPathPlugin/" },
      ],
      tips: [
        "보관함 아이콘이 화면에 보일 때만 날리세요. 보이지 않는 곳으로 날아가면 사라진 것처럼 느껴집니다.",
        "저장에 실패하면 숫자를 되돌리고 이유를 글로 알려 주세요.",
      ],
    },
    {
      id: "sold-out",
      name: "마감되면 흐려지기",
      tag: "품절 상태(sold-out state)",
      summary: "자리가 다 차면 사진의 색이 빠지고 표시가 마감으로 바뀝니다. 카드를 지우지 않고 다음 할 일을 이어 줍니다.",
      hint: "예약하기를 두 번 눌러 자리를 모두 채워 보세요.",
      terms: [
        { en: "sold-out state", ko: "품절이나 마감을 나타내는 상태입니다." },
        { en: "disabled card", ko: "쓸 수 없는 카드를 넓게 부르는 말입니다." },
      ],
      prompt:
        "남은 자리가 0이 되면 카드 사진을 300ms 동안 흑백으로 바꾸고 투명도를 60%로 낮춰 줘. 글자는 흐리게 하지 말고 그대로 읽히게 해 줘. 왼쪽 위 표시는 '남은 자리 1'에서 '마감'으로 바꾸고, 예약 버튼은 '빈자리 알림 받기'로 바꿔 줘. 카드는 목록에서 바로 없애지 말고 같은 자리에 둬 줘. 상태가 바뀐 것은 스크린리더에도 알려 줘.",
      made: "CSS filter의 grayscale과 opacity를 transition으로 바꿨습니다.",
      libs: [{ name: "Tailwind CSS", use: "grayscale, opacity-60", url: "https://tailwindcss.com/docs/filter-grayscale" }],
      tips: [
        "카드 전체를 흐리게 만들면 글자를 읽을 수 없습니다. 사진만 흐리게 하세요.",
        "색이 빠진 것만으로는 이유를 알 수 없습니다. '마감'이라는 글자를 꼭 붙이세요.",
      ],
    },
    {
      id: "group",
      name: "접히고 펴지는 묶음",
      tag: "익스팬더블 스택(expandable stack)",
      summary: "비슷한 카드를 한 장처럼 겹쳐 두었다가 누르면 펼칩니다. 알림이나 다가오는 일정처럼 양이 많을 때 씁니다.",
      hint: "겹친 카드나 3개 모두 보기를 눌러 보세요.",
      terms: [
        { en: "expandable stack", ko: "겹친 카드가 목록으로 펼쳐지는 부품입니다." },
        { en: "grouped notifications", ko: "알림을 묶어 보여 주는 방식입니다. 휴대폰 잠금 화면에서 볼 수 있습니다." },
      ],
      prompt:
        "카드 세 장을 한 장처럼 겹쳐 두고, 누르면 목록으로 펼쳐지게 해 줘. 접혔을 때 뒤 카드는 10px씩 아래로, 5%씩 작게 보여 줘. 펼칠 때는 350ms 동안 ease-out으로 제자리를 찾아가고, 카드마다 40ms씩 늦게 시작해 줘. 위쪽에 '3개 모두 보기'와 '접기'로 바뀌는 버튼을 두고 aria-expanded도 함께 바꿔 줘. 접혀 있을 때 뒤에 가려진 카드는 스크린리더와 키보드에서 건너뛰게 해 줘.",
      made: "카드의 순서를 CSS 변수로 넘겨 transform으로 겹치고 펼쳤습니다.",
      libs: [
        { name: "Motion", use: "layout", url: MOTION },
        { name: "Sonner", use: "쌓이는 알림", url: "https://sonner.emilkowal.ski" },
      ],
      tips: [
        "몇 개가 숨어 있는지 숫자로 알려 주세요. 겹친 모양만으로는 개수를 알 수 없습니다.",
        "펼치면 아래 내용이 밀립니다. 펼친 만큼의 높이를 함께 움직여 주세요.",
      ],
    },
    {
      id: "parallax",
      name: "사진이 살짝 늦게 따라오기",
      tag: "패럴랙스(parallax)",
      summary: "카드를 넘기면 틀보다 사진이 조금 늦게 움직여 창밖을 보는 듯한 깊이가 생깁니다. 사진이 주인공인 카드에 씁니다.",
      hint: "카드를 옆으로 넘기면서 사진 속 산을 보세요.",
      terms: [
        { en: "parallax", ko: "가까운 것과 먼 것이 다른 속도로 움직이는 효과입니다." },
        { en: "parallax carousel", ko: "옆으로 넘기는 카드에 이 효과를 넣은 것입니다." },
      ],
      prompt:
        "옆으로 넘기는 카드 목록에서 사진이 카드보다 조금 늦게 따라오게 해 줘. 사진을 카드보다 30% 넓게 만들고, 카드가 화면 가운데에서 벗어난 만큼 반대쪽으로 최대 15%까지 옮겨 줘. 스크롤 위치에 바로 연결하고 따로 지연을 넣지 마 줘. 카드는 가운데에 맞춰 멈추게 하고, 이전과 다음 버튼도 넣어 줘. 움직임 줄이기 설정을 켠 사람에게는 사진을 고정해 줘.",
      made: "가로 스크롤 위치를 읽어 사진의 CSS transform을 바꿨습니다.",
      libs: [
        { name: "Embla Carousel", use: "Parallax 예제", url: "https://www.embla-carousel.com" },
        { name: "Motion", use: "useScroll, useTransform", url: MOTION },
      ],
      tips: [
        "사진 위의 글자는 카드와 함께 움직이게 두세요. 글자까지 밀리면 읽기 어렵습니다.",
        "사진이 카드보다 충분히 넓어야 가장자리에 빈틈이 보이지 않습니다.",
      ],
    },
  ],
  notes: [
    {
      heading: "왜 0.05초씩 늦추나요",
      body: [
        "카드가 한꺼번에 나타나면 어디부터 봐야 할지 알 수 없습니다. 0.2초씩 늦추면 네 번째 카드가 다 올라올 때까지 1초 가까이 걸려 화면이 느리게 느껴집니다. 0.05초는 순서는 보이지만 기다린다는 느낌은 들지 않는 간격입니다.",
        "0.05초는 법칙이 아니라 출발점입니다. 디자인 엔지니어 에밀 코발스키는 0.03초에서 0.08초 사이를 권합니다. 카드가 작고 많으면 0.03초, 크고 적으면 0.08초 쪽으로 옮겨 가며 눈으로 맞추세요.",
      ],
    },
    {
      heading: "카드 움직임은 한 번에 하나만",
      body: [
        "등장, 떠오르기, 기울기를 한 카드에 모두 넣으면 무엇에 반응하는지 알기 어렵습니다. 화면이 열릴 때 하나, 만졌을 때 하나면 충분합니다.",
        "프롬프트를 붙여 넣을 때는 지금 쓰는 기술과 바꿀 화면을 앞에 한 줄로 적어 주세요. 예를 들어 'React와 Tailwind를 쓰고 있어. 여행지 목록 화면에 적용해 줘.'라고 적으면 됩니다.",
      ],
    },
  ],
  faq: [
    {
      question: "스크롤할 때마다 카드가 등장하게 해도 되나요?",
      answer: "처음 보이는 순간에 한 번만 쓰는 편이 좋습니다. 올렸다 내릴 때마다 다시 나타나면 읽던 곳을 놓치기 쉽습니다. 내용이 먼저인 글이나 업무 화면에서는 빼는 편이 낫습니다.",
    },
    {
      question: "여기 나온 라이브러리를 꼭 설치해야 하나요?",
      answer: "아니요. 이 화면의 카드는 모두 별도 움직임 라이브러리 없이 만들었습니다. 다만 끌어서 순서 바꾸기처럼 키보드와 스크린리더까지 챙겨야 하는 요소는 검증된 라이브러리를 쓰는 편이 안전합니다.",
    },
    {
      question: "움직임을 줄이는 설정은 왜 넣나요?",
      answer: "화면의 움직임 때문에 어지러움을 느끼는 사람이 있습니다. 기기의 움직임 줄이기 설정을 켜면 이 화면의 예시도 기울기와 회전, 이동을 빼고 보여 줍니다.",
    },
  ],
  sources: [
    { label: "Emil Kowalski, Animation Standards", url: "https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md" },
    { label: "W3C, WCAG 2.2 Dragging Movements 해설", url: "https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements" },
  ],
  skill: {
    name: "card-interactions",
    description: "웹 카드와 카드 목록에 등장, 떠오르기, 펼치기, 순서 바꾸기 같은 마이크로인터랙션을 넣거나 다듬을 때 사용합니다. 카드 12종의 값과 예외를 담고 있습니다.",
    example: "여행지 목록에 하나씩 등장을 적용해 줘",
  },
};
