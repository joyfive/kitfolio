/* 플레이그라운드 숫자. 움직임 값은 영상과 같은 값이다.
   라이브러리 이름과 라이선스는 2026-12-25 npm 등록 정보로 확인했다. */
import type { PlayEpisode } from "./types";

const MOTION = "https://motion.dev/docs/react";
const FLOW = { name: "NumberFlow", url: "https://number-flow.barvian.me" };
const GESTURE = { name: "@use-gesture/react", url: "https://use-gesture.netlify.app" };

export const NUMBER: PlayEpisode = {
  slug: "number",
  topic: "숫자",
  heading: "숫자 마이크로인터랙션 12종",
  lead: "직접 바꿔 보고, 마음에 드는 움직임을 프롬프트, 스킬, 라이브러리로 내 프로젝트에 적용하세요.",
  seo: {
    title: "숫자 UI 인터랙션 12종 | 써 보고 프롬프트 복사",
    description: "카운트업, 카운트다운, 진행률처럼 값이 바뀌는 움직임 12종을 체험합니다. 요소마다 명칭과 라이브러리, AI용 프롬프트를 담았습니다.",
  },
  ogTitle: "숫자 마이크로인터랙션 12종",
  choice: {
    label: "숫자가 바뀌는 방법",
    start: 2,
    options: [
      { name: "폭 제각각", say: "숫자가 흔들리면 안 됩니다." },
      { name: "3초 동안", say: "오래 세어도 안 됩니다." },
      { name: "0.6초 안에", say: "폭을 맞추고, 0.6초 안에 끝내세요.", note: "0.6초" },
    ],
  },
  items: [
    {
      id: "total",
      name: "굴러가는 합계",
      tag: "넘버 티커(number ticker)",
      summary: "자리마다 숫자가 굴러 새 값으로 바뀝니다. 무엇이 얼마나 바뀌었는지 보이면서도 0.6초 안에 끝납니다.",
      hint: "점심과 택시를 눌러 더해 보고, 아래에서 바뀌는 방법을 견줘 보세요.",
      terms: [
        { en: "number ticker", ko: "자리마다 숫자가 굴러 새 값으로 바뀌는 표시입니다." },
        { en: "rolling number", ko: "자리마다 굴러서 바뀌는 숫자입니다." },
        { en: "odometer", ko: "자동차 주행거리계에서 온 이름입니다. 예제를 찾을 때 많이 씁니다." },
        { en: "tabular numbers", ko: "숫자마다 폭이 같은 글자 모양입니다." },
      ],
      prompt:
        "합계가 바뀌면 자리마다 숫자가 위아래로 굴러 새 값이 되게 해 줘. 한 자리는 420ms 동안 ease-out으로 움직이고, 왼쪽부터 45ms씩 늦게 시작해서 전체가 0.6초 안에 끝나게 해 줘. font-variant-numeric: tabular-nums로 숫자 폭을 똑같이 맞춰 흔들리지 않게 해 줘. 굴러가는 중에 값이 또 바뀌면 지금 위치에서 이어 가 줘. 스크린리더에는 굴러가는 숫자 말고 마지막 값만 한 번 읽어 줘. 움직임 줄이기 설정을 켜면 바로 바꿔 줘.",
      made: "자리마다 0부터 9까지 세로로 늘어놓고 CSS translateY로 굴렸습니다.",
      libs: [
        { ...FLOW, use: "NumberFlow" },
        { name: "Motion", use: "useSpring, useTransform", url: MOTION },
      ],
      tips: [
        "0.6초는 다섯 자리 기준입니다. 자릿수가 많으면 늦추는 간격을 줄여 전체 시간을 지키세요.",
        "주식처럼 1초에도 몇 번씩 바뀌는 값은 굴리지 마세요. 색만 잠깐 바꾸는 편이 읽기 쉽습니다.",
      ],
    },
    {
      id: "date-flip",
      name: "위아래로 바뀌는 날짜",
      tag: "슬라이드 트랜지션(slide transition)",
      summary: "날짜가 칸 높이만큼 미끄러져 바뀝니다. 앞날로 갈 때와 지난날로 갈 때의 방향이 달라 헷갈리지 않습니다.",
      hint: "화살표나 요일을 눌러 보세요.",
      terms: [
        { en: "slide transition", ko: "위아래로 미끄러지며 바뀌는 전환입니다." },
        { en: "direction-aware animation", ko: "방향에 따라 움직임이 달라지는 방식입니다." },
      ],
      prompt:
        "날짜를 바꾸면 숫자가 칸 높이만큼 위아래로 미끄러지며 바뀌게 해 줘. 다음 날은 아래에서 올라오고, 이전 날은 위에서 내려오게 해 줘. 280ms 동안 ease-in-out으로 움직이고 지나가는 숫자는 흐리게 해 줘. 아래 요일 칩은 고른 것만 1.1배로 키우고 진하게 바꿔 줘. 칸 밖으로 나간 숫자는 보이지 않게 가려 줘. 스크린리더에는 '12월 25일 금요일'처럼 한 번에 읽어 줘.",
      made: "날짜를 세로로 늘어놓은 띠를 CSS translateY로 옮겼습니다.",
      libs: [
        { name: "Motion", use: "AnimatePresence, custom", url: MOTION },
        { ...FLOW, use: "trend" },
      ],
      tips: [
        "여러 날을 한꺼번에 건너뛸 때도 시간은 같게 두세요. 하루마다 멈추면 답답합니다.",
        "달이 바뀌면 월 글자도 함께 움직여야 합니다. 숫자만 바뀌면 놓치기 쉽습니다.",
      ],
    },
    {
      id: "balance",
      name: "쓰는 만큼 줄어드는 잔액",
      tag: "애니메이티드 카운터(animated counter)",
      summary: "돈을 쓰면 잔액이 빠르게 줄고, 줄어드는 동안만 빨갛게 보입니다. 바뀐 순간을 놓치지 않게 합니다.",
      hint: "커피, 점심, 책을 눌러 보세요.",
      terms: [
        { en: "animated counter", ko: "숫자가 세어지듯 새 값으로 바뀌는 움직임입니다." },
        { en: "change flash", ko: "값이 바뀐 순간만 색으로 알리는 효과입니다." },
      ],
      prompt:
        "지출을 넣으면 남은 돈이 280ms 동안 ease-out으로 줄어들게 해 줘. 줄어드는 동안만 숫자를 빨갛게 하고 끝나면 원래 색으로 돌려 줘. 숫자 폭은 tabular-nums로 고정해 줘. 아래에는 '커피 4,800원을 썼습니다'가 위에서 10px 내려오며 260ms 동안 나타나게 해 줘. 남은 돈이 모자라면 줄이지 말고 이유를 글로 알려 줘. 계산은 정수로 하고, 화면의 움직임이 실제 잔액보다 늦어도 저장된 값은 바로 바꿔 줘.",
      made: "requestAnimationFrame으로 앞 값에서 새 값까지 세었습니다.",
      libs: [
        { name: "react-countup", use: "useCountUp", url: "https://react-countup.now.sh/" },
        { ...FLOW, use: "NumberFlow" },
      ],
      tips: [
        "빨간색만으로 줄었다는 뜻을 전하지 마세요. 무엇에 썼는지 글을 함께 보여 주세요.",
        "계속 빨갛게 두면 경고처럼 보입니다. 바뀐 순간에만 쓰세요.",
      ],
    },
    {
      id: "saving",
      name: "차오르는 저축액",
      tag: "리퀴드 필(liquid fill)",
      summary: "저축한 만큼 물이 차오르고, 물에 잠긴 글자는 색이 바뀝니다. 목표까지의 거리가 그림으로 보입니다.",
      hint: "15만원 넣기를 여러 번 눌러 보세요.",
      terms: [
        { en: "liquid fill", ko: "물이 차오르는 모양의 진행률 표시입니다." },
        { en: "wave progress", ko: "물결이 있는 진행률을 부르는 말입니다." },
      ],
      prompt:
        "저축액이 목표의 몇 퍼센트인지 상자에 물이 차오르는 모양으로 보여 줘. 돈을 넣으면 1.3초 동안 살짝 출렁이며 새 높이로 올라가게 해 줘. 물 윗면에는 높이 8px 물결 두 장이 서로 다른 속도로 옆으로 흐르게 해 줘. 물에 잠긴 글자는 흰색, 밖의 글자는 진한 색으로 경계에서 정확히 나뉘게 해 줘. 화면에 보이지 않을 때는 물결을 멈추고, 움직임 줄이기 설정을 켜면 물결 없이 높이만 바꿔 줘.",
      made: "색을 뒤집은 같은 글을 겹쳐 두고 물결 모양 CSS mask로 물 높이만큼만 보여 줬습니다.",
      libs: [{ name: "Motion", use: "useSpring", url: MOTION }],
      tips: [
        "정확한 값이 중요하면 숫자를 꼭 함께 보여 주세요. 물 높이만으로는 60%와 65%를 구분하기 어렵습니다.",
        "한 화면에 하나만 두세요. 물결이 여러 개면 어디를 봐야 할지 모릅니다.",
      ],
    },
    {
      id: "countdown",
      name: "남은 시간 카운트다운",
      tag: "카운트다운 타이머(countdown timer)",
      summary: "숫자가 바뀔 때마다 위에서 펴지듯 내려옵니다. 마감이 다가오는 느낌을 과하지 않게 줍니다.",
      hint: "10초 남기기를 눌러 마감까지 지켜보세요.",
      terms: [
        { en: "countdown timer", ko: "남은 시간을 거꾸로 세는 표시입니다." },
        { en: "flip clock", ko: "숫자판이 넘어가는 시계에서 온 이름입니다." },
      ],
      prompt:
        "마감까지 남은 시간을 시간, 분, 초 세 칸으로 보여 줘. 숫자가 바뀐 칸만 위로 22px, rotateX 60도에서 시작해 240ms 동안 ease-out으로 펴지며 내려오게 해 줘. 1초씩 빼지 말고 끝나는 시각에서 지금 시각을 빼서 계산해 줘. 그래야 다른 탭에 다녀와도 맞아. 10초가 남으면 색과 글을 함께 바꾸고, 끝나면 '특가를 마감했습니다'로 바꿔 줘. 스크린리더가 1초마다 읽지 않게 해 줘.",
      made: "숫자가 바뀌면 key를 새로 줘 CSS keyframes가 다시 시작되게 했습니다.",
      libs: [
        { ...FLOW, use: "NumberFlowGroup" },
        { name: "Motion", use: "AnimatePresence", url: MOTION },
      ],
      tips: [
        "새로고침하면 다시 늘어나는 가짜 마감은 쓰지 마세요. 한 번 들키면 가격도 믿지 않습니다.",
        "하루 넘게 남았다면 초는 빼세요. '3일 남음'이면 충분합니다.",
      ],
    },
    {
      id: "budget",
      name: "막대로 차는 예산",
      tag: "프로그레스 바(progress bar)",
      summary: "항목마다 막대가 차례로 차고, 예산을 넘으면 한 번 흔들립니다. 어디에 많이 썼는지 바로 비교됩니다.",
      hint: "항목을 눌러 더 써 보세요. 예산을 넘은 항목을 다시 누르면 처음으로 돌아갑니다.",
      terms: [
        { en: "progress bar", ko: "값만큼 차오르는 막대입니다." },
        { en: "shake feedback", ko: "넘었거나 틀렸을 때 흔들어 알리는 효과입니다." },
      ],
      prompt:
        "식비, 교통, 쇼핑 예산을 가로 막대 세 개로 보여 줘. 처음 보일 때 막대가 0에서 값까지 750ms 동안 ease-in-out으로 차고, 줄마다 120ms씩 늦게 시작하게 해 줘. 예산을 넘으면 막대를 끝까지 채우고 빨갛게 바꾼 뒤 300ms 동안 좌우 8px로 한 번 흔들어 줘. 오른쪽 숫자는 '2% 넘었습니다'처럼 글로 바꿔 줘. 막대 폭을 바꾸지 말고 transform으로 움직이고, 화면을 다시 볼 때마다 처음부터 채우지 마.",
      made: "막대를 CSS translateX로 옮기고 transition-delay로 차례를 줬습니다.",
      libs: [
        { name: "Motion", use: "whileInView, stagger", url: MOTION },
        { name: "Recharts", use: "BarChart", url: "https://github.com/recharts/recharts" },
      ],
      tips: [
        "빨간색과 함께 글을 꼭 바꾸세요. 색을 구분하기 어려운 사람도 알 수 있어야 합니다.",
        "흔들림은 넘는 순간 한 번이면 됩니다. 볼 때마다 흔들리면 혼나는 기분이 듭니다.",
      ],
    },
    {
      id: "graph",
      name: "그래프 따라가는 금액",
      tag: "차트 스크러빙(chart scrubbing)",
      summary: "그래프를 손가락으로 훑으면 점과 큰 숫자가 함께 움직입니다. 작은 풍선 도움말보다 읽기 쉽습니다.",
      hint: "그래프를 좌우로 훑어 보세요. 키보드 화살표로도 옮길 수 있습니다.",
      terms: [
        { en: "chart scrubbing", ko: "그래프를 훑어 값을 확인하는 동작입니다." },
        { en: "crosshair", ko: "지금 보는 위치를 알려 주는 선입니다." },
      ],
      prompt:
        "일주일 지출 그래프를 손가락이나 마우스로 훑으면 가장 가까운 위치에 점과 세로 점선이 따라오게 해 줘. 위의 큰 금액과 요일도 함께 바뀌게 해 줘. 훑는 동안에는 전환 효과 없이 손에 바로 붙고, 놓으면 가장 가까운 요일로 200ms 동안 맞춰지게 해 줘. 휴대폰에서 위아래 스크롤은 막지 마. 금액은 tabular-nums로 폭을 고정하고, 키보드 화살표로도 요일을 옮길 수 있게 해 줘.",
      made: "누른 가로 위치를 요일로 바꾸고 두 날 사이의 값을 이어서 계산했습니다.",
      libs: [
        { name: "Recharts", use: "Tooltip, activeIndex", url: "https://github.com/recharts/recharts" },
        { name: "visx", use: "XYChart, Tooltip", url: "https://github.com/airbnb/visx" },
      ],
      tips: [
        "손가락이 점을 가립니다. 값은 손가락 옆이 아니라 화면 위쪽에 크게 보여 주세요.",
        "그래프 아래에 표나 요약 문장을 함께 두면 그래프를 읽기 어려운 사람도 볼 수 있습니다.",
      ],
    },
    {
      id: "goal",
      name: "목표까지 도는 원",
      tag: "프로그레스 링(progress ring)",
      summary: "원이 목표만큼 돌아 차고, 다 차면 살짝 커졌다 돌아옵니다. 끝이 있는 목표에 잘 맞습니다.",
      hint: "저축하기를 눌러 목표를 채워 보세요.",
      terms: [
        { en: "progress ring", ko: "둥근 고리 모양 진행률입니다." },
        { en: "activity ring", ko: "운동 앱에서 널리 알려진 이름입니다." },
      ],
      prompt:
        "이번 달 저축 목표를 둥근 고리로 보여 줘. 저축하면 고리가 12시 방향에서 시작해 새 값까지 950ms 동안 ease-in-out으로 돌며 차게 해 줘. 가운데 퍼센트도 고리와 똑같은 속도로 바뀌게 해 줘. 100%가 되면 고리 전체가 300ms 동안 1.06배로 커졌다 돌아오고, 가운데 글이 '달성'으로 바뀌게 해 줘. SVG의 stroke-dashoffset을 쓰고, 상태는 '목표의 75%를 모았습니다'처럼 글로도 알려 줘.",
      made: "SVG 원의 stroke-dashoffset과 숫자를 같은 진행률로 움직였습니다.",
      libs: [
        { name: "react-circular-progressbar", use: "CircularProgressbar", url: "https://github.com/kevinsqi/react-circular-progressbar" },
        { name: "Motion", use: "pathLength", url: MOTION },
      ],
      tips: [
        "목표를 넘길 수 있는 값이라면 넘친 만큼을 어떻게 보여 줄지 먼저 정하세요.",
        "여러 항목을 비교할 때는 원보다 막대가 낫습니다. 눈은 각도보다 길이를 잘 견줍니다.",
      ],
    },
    {
      id: "cheers",
      name: "늘어나는 좋아요 수",
      tag: "좋아요 카운터(like counter)",
      summary: "누를 때마다 +1이 떠오르고 바뀐 자리만 굴러갑니다. 1만부터는 짧게 줄여 자리를 지킵니다.",
      hint: "하트를 네 번 넘게 눌러 1만을 넘겨 보세요.",
      terms: [
        { en: "like counter", ko: "좋아요 수를 세는 표시입니다." },
        { en: "compact number", ko: "1.2만처럼 줄여 쓴 숫자입니다." },
      ],
      prompt:
        "하트를 누르면 하트가 0.8배에서 1배로 300ms 동안 튀고, '+1'이 위로 34px 떠오르며 700ms 동안 사라지게 해 줘. 좋아요 수는 바뀐 자리만 420ms 동안 굴러가게 해 줘. 1만이 넘으면 '1만', '1.2만'처럼 줄여 쓰고, 정확한 수는 아래에 작게 보여 줘. 줄일 때는 반올림하지 말고 버려서 아직 안 된 수를 됐다고 하지 않게 해 줘. 연달아 눌러도 모두 세고, 서버에는 모아서 한 번에 보내 줘.",
      made: "오른쪽 끝에서 센 자리로 key를 줘, 바뀌지 않은 자리는 가만히 있게 했습니다.",
      libs: [
        { ...FLOW, use: "format: { notation: \"compact\" }" },
        { name: "Motion", use: "AnimatePresence", url: MOTION },
      ],
      tips: [
        "누를 때마다 숫자 전체가 움직이면 정신없습니다. 바뀐 자리만 움직이세요.",
        "한국어는 천이 아니라 만에서 줄여야 읽기 쉽습니다. '12K' 대신 '1.2만'으로 쓰세요.",
      ],
    },
    {
      id: "rank",
      name: "순위가 바뀌는 목록",
      tag: "리더보드(leaderboard)",
      summary: "순위가 바뀌면 줄이 새 자리로 미끄러져 갑니다. 무엇이 올라가고 내려갔는지 눈으로 따라갑니다.",
      hint: "지난주와 이번 주를 번갈아 눌러 보세요.",
      terms: [
        { en: "leaderboard", ko: "순위를 차례로 보여 주는 목록입니다." },
        { en: "FLIP animation", ko: "앞뒤 위치를 재서 이어 주는 방법의 이름입니다." },
      ],
      prompt:
        "기간을 바꾸면 지출 순위 목록의 줄이 새 순위 자리로 340ms 동안 ease-in-out으로 미끄러져 가게 해 줘. 금액은 자리마다 420ms 동안 굴러가게 해 줘. 순위가 바뀐 줄에는 '▲ 2'나 '▼ 1'을 200ms 늦게 보여 줘. 스크린리더에는 화살표 대신 '2계단 올랐습니다'로 읽어 줘. 줄마다 고유한 key를 써서 같은 항목이 이어서 움직이게 하고, 실제 문서 순서도 새 순위에 맞춰 줘.",
      made: "줄을 겹쳐 두고 순위만큼 CSS translateY로 내렸습니다.",
      libs: [
        { name: "AutoAnimate", use: "useAutoAnimate", url: "https://auto-animate.formkit.com" },
        { name: "Motion", use: "layout", url: MOTION },
      ],
      tips: [
        "여러 줄이 한꺼번에 움직이면 따라가기 어렵습니다. 열 줄 안쪽에서 쓰세요.",
        "사용자가 누르려는 순간 줄이 움직이면 엉뚱한 것을 누릅니다. 실시간 순위는 잠깐 멈춰 주세요.",
      ],
    },
    {
      id: "badge",
      name: "튀어 오르는 알림 숫자",
      tag: "배지(badge)",
      summary: "새 알림이 오면 숫자가 아래에서 톡 튀어 오릅니다. 100개부터는 99+로 줄여 자리를 지킵니다.",
      hint: "1개 받기와 45개 받기를 눌러 보세요.",
      terms: [
        { en: "badge", ko: "아이콘 위에 붙는 알림 숫자입니다." },
        { en: "badge pop", ko: "배지가 톡 튀며 나타나는 움직임입니다." },
      ],
      prompt:
        "종 아이콘 오른쪽 위에 알림 숫자를 보여 줘. 처음 생길 때는 배지가 0.6배에서 1배로 320ms 동안 튀며 나타나고, 숫자가 바뀔 때는 숫자만 8px 아래에서 260ms 동안 튀어 오르게 해 줘. 두 자리가 되면 배지가 옆으로만 늘어나 둥근 모양을 지키게 해 줘. 100개부터는 '99+'로 보여 줘. 0개면 배지를 없애 줘. 버튼 이름에 '읽지 않은 알림 8개'를 넣어 스크린리더에도 알려 줘.",
      made: "배지와 숫자에 따로 key를 줘 각각 CSS keyframes를 다시 시작했습니다.",
      libs: [
        { name: "Motion", use: "AnimatePresence, key", url: MOTION },
        { ...FLOW, use: "NumberFlow" },
      ],
      tips: [
        "꼭 봐야 하는 알림에만 숫자를 붙이세요. 광고까지 세면 숫자를 믿지 않게 됩니다.",
        "숫자가 필요 없으면 점 하나로 충분합니다.",
      ],
    },
    {
      id: "scrub",
      name: "끌어서 정하는 금액",
      tag: "룰러 피커(ruler picker)",
      summary: "눈금을 좌우로 끌어 금액을 정합니다. 자판을 열지 않고 대략 맞춘 뒤 버튼으로 다듬습니다.",
      hint: "눈금을 좌우로 끌어 보세요. 더하기와 빼기, 키보드 화살표로도 바꿀 수 있습니다.",
      terms: [
        { en: "ruler picker", ko: "자의 눈금을 밀어 값을 고르는 부품입니다." },
        { en: "drag to adjust", ko: "끌어서 값을 바꾸는 방식입니다." },
      ],
      prompt:
        "눈금자를 좌우로 끌어 금액을 정하게 해 줘. 10px을 끌면 1,000원이 바뀌고, 열 칸마다 긴 눈금을 그려 줘. 가운데 바늘은 고정하고 눈금이 손을 그대로 따라오게 해 줘. 놓으면 가장 가까운 칸으로 200ms 동안 맞춰지게 해 줘. 0원과 30만원에서 멈추게 해 줘. 같은 일을 하는 더하기, 빼기 버튼을 넣고, role=\"slider\"로 만들어 화살표 키와 Home, End로도 바꿀 수 있게 해 줘. 휴대폰의 위아래 스크롤은 막지 마.",
      made: "끈 거리를 값으로 바꾸고, 눈금은 CSS 그라데이션으로 그려 옮겼습니다.",
      libs: [
        { ...GESTURE, use: "useDrag" },
        { name: "Base UI", use: "Number Field, ScrubArea", url: "https://base-ui.com" },
      ],
      tips: [
        "정확한 금액이 필요한 송금에는 직접 입력하는 칸을 함께 두세요.",
        "범위가 넓으면 빠르게 끌수록 크게 바뀌게 하세요. 끝까지 가는 데 지치지 않게 합니다.",
      ],
    },
  ],
  notes: [
    {
      heading: "왜 폭을 맞추고 0.6초 안에 끝내나요",
      body: [
        "글꼴의 숫자는 1이 좁고 0이 넓은 경우가 많습니다. 그대로 세면 숫자 전체가 좌우로 떨립니다. tabular-nums 한 줄이면 숫자마다 폭이 같아져 제자리에서 바뀝니다.",
        "세는 동안에는 값을 읽을 수 없습니다. 3초 동안 세면 3초를 기다려야 합니다. 0.6초는 법칙이 아니라 이 화면의 기준입니다. 한 자리 0.42초에 0.045초씩 늦추면 다섯 자리가 그 안에 끝납니다.",
      ],
    },
    {
      heading: "움직이지 않아도 되는 숫자가 더 많습니다",
      body: [
        "표에 있는 숫자, 읽으려고 연 명세서, 1초에도 여러 번 바뀌는 값은 그냥 바꾸세요. 움직임은 사용자가 방금 한 일의 결과를 보여 줄 때 가장 쓸모 있습니다.",
        "프롬프트를 붙여 넣을 때는 값의 범위와 단위를 함께 적어 주세요. 예를 들어 '0원부터 100만원까지, 원 단위야.'라고 적으면 자릿수와 줄여 쓰는 방법까지 맞춰 줍니다.",
      ],
    },
  ],
  faq: [
    {
      question: "tabular-nums가 듣지 않으면 어떻게 하나요?",
      answer: "글꼴에 폭이 같은 숫자가 들어 있어야 합니다. Pretendard와 Inter는 지원합니다. 지원하지 않는 글꼴이라면 자리마다 폭을 정한 칸에 숫자를 하나씩 넣으면 됩니다.",
    },
    {
      question: "스크린리더는 굴러가는 숫자를 어떻게 읽나요?",
      answer: "그대로 두면 중간 숫자를 모두 읽거나 자리마다 끊어 읽습니다. 움직이는 부분에는 aria-hidden을 넣고, 마지막 값을 담은 글을 따로 두어 한 번만 읽게 하세요.",
    },
    {
      question: "움직임 줄이기 설정을 켜면 어떻게 보이나요?",
      answer: "숫자가 구르거나 튀지 않고 새 값으로 바로 바뀝니다. 진행률처럼 값 자체를 알려 주는 그림은 남기고, 물결과 흔들림처럼 꾸미는 움직임은 뺍니다.",
    },
  ],
  sources: [
    { label: "MDN, font-variant-numeric", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric" },
    { label: "W3C, WCAG 2.2 Dragging Movements 해설", url: "https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements" },
  ],
  skill: {
    name: "number-interactions",
    description: "합계, 잔액, 진행률처럼 화면의 숫자가 바뀔 때 굴리기, 세기, 채우기 같은 마이크로인터랙션을 넣거나 다듬을 때 사용합니다. 숫자 12종의 값과 예외를 담고 있습니다.",
    example: "장바구니 합계에 굴러가는 합계를 적용해 줘",
  },
};
