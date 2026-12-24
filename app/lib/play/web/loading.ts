/* 플레이그라운드 로딩. 움직임 값은 영상과 같은 값이다.
   라이브러리 이름과 라이선스는 2026-12-25 npm 등록 정보로 확인했다. */
import type { PlayEpisode } from "./types";

const MOTION = "https://motion.dev/docs/react";
const QUERY = "https://tanstack.com/query";

export const LOADING: PlayEpisode = {
  slug: "loading",
  topic: "로딩",
  heading: "로딩 마이크로인터랙션 12종",
  lead: "직접 기다려 보고, 마음에 드는 움직임을 프롬프트, 스킬, 라이브러리로 내 프로젝트에 적용하세요.",
  seo: {
    title: "로딩 UI 인터랙션 12종 | 써 보고 프롬프트 복사",
    description: "스켈레톤, 진행률 막대, 당겨서 새로고침 등 로딩에 쓰는 움직임 12종을 체험합니다. 요소마다 명칭과 라이브러리, AI용 프롬프트를 담았습니다.",
  },
  ogTitle: "로딩 마이크로인터랙션 12종",
  choice: {
    label: "기다리는 시간",
    start: 1,
    options: [
      { name: "1초 미만", say: "금방 끝나는데 띄우면 안 됩니다. 결과만 바꾸세요.", note: "표시 없음" },
      { name: "1~10초", say: "들어올 자리를 먼저 보여 주세요.", note: "뼈대" },
      { name: "10초 이상", say: "10초가 넘으면 남은 양을 보여 주세요.", note: "남은 시간" },
    ],
  },
  items: [
    {
      id: "skeleton",
      name: "자리를 잡아 두는 뼈대",
      tag: "스켈레톤(skeleton)",
      summary: "내용이 들어올 자리를 같은 크기의 회색 면으로 먼저 보여 줍니다. 다 불러왔을 때 화면이 밀리지 않습니다.",
      hint: "아래에서 기다리는 시간을 바꿔 보세요. 시간에 따라 보여 주는 방법이 달라집니다.",
      terms: [
        { en: "skeleton", ko: "내용의 뼈대를 먼저 보여 주는 화면입니다. 가장 널리 쓰는 이름입니다." },
        { en: "shimmer", ko: "뼈대 위로 빛이 지나가는 효과를 부르는 말입니다." },
        { en: "content placeholder", ko: "내용이 올 자리를 맡아 두는 부품입니다." },
      ],
      prompt:
        "목록을 불러오는 동안 실제 항목과 똑같은 크기와 간격으로 회색 뼈대를 보여 줘. 뼈대 위로 옅은 빛이 0.8초마다 지나가게 해 줘. 다 불러오면 뼈대가 70ms씩 차례로 250ms 동안 사라지며 내용이 드러나게 해 줘. 1초 안에 끝나면 뼈대를 띄우지 말고 결과만 바꿔 줘. 10초가 넘는 작업이면 뼈대 대신 남은 시간과 진행률을 보여 줘. 불러오는 중에는 aria-busy를 켜고, 끝나면 몇 개를 찾았는지 스크린리더에 알려 줘.",
      made: "실제 항목 위에 같은 크기의 면을 겹치고 CSS transition으로 걷어 냈습니다.",
      libs: [
        { name: "react-loading-skeleton", use: "Skeleton, SkeletonTheme", url: "https://github.com/dvtng/react-loading-skeleton" },
        { name: "TanStack Query", use: "isPending", url: QUERY },
      ],
      tips: [
        "뼈대의 크기가 실제와 다르면 불러온 순간 화면이 튑니다. 실제 항목과 같은 틀을 쓰세요.",
        "얼마나 걸릴지 미리 알 수 없다면 1초를 기다렸다가 띄우고, 한번 띄웠으면 잠깐은 유지하세요.",
      ],
    },
    {
      id: "steps",
      name: "단계가 차는 예약 진행",
      tag: "스텝 인디케이터(step indicator)",
      summary: "한 단계를 마치면 체크가 그려지고 선이 다음 단계로 이어집니다. 몇 단계가 남았는지 한눈에 보입니다.",
      hint: "아래 버튼을 눌러 단계를 차례로 마쳐 보세요.",
      terms: [
        { en: "step indicator", ko: "지금 몇 단계인지 보여 주는 표시입니다." },
        { en: "progress stepper", ko: "단계를 차례로 보여 주는 부품입니다. 라이브러리에서 찾을 때 이 말을 쓰세요." },
        { en: "progress tracker", ko: "주문이나 배송 진행을 보여 줄 때 쓰는 이름입니다." },
      ],
      prompt:
        "세 단계 예약 과정을 세로로 보여 줘. 한 단계를 마치면 동그라미가 0.8배에서 1배로 340ms 동안 살짝 튀며 진해지고, 안에 체크 선이 250ms 동안 그려지게 해 줘. 120ms 뒤에 선이 다음 단계로 280ms 동안 내려가며 차게 해 줘. 지금 단계는 연한 색으로 구분하고 aria-current=\"step\"을 넣어 줘. 색만으로 구분하지 말고 마친 단계에는 체크, 남은 단계에는 숫자를 보여 줘.",
      made: "선은 CSS scaleY로, 체크는 stroke-dashoffset으로 그렸습니다.",
      libs: [{ name: "Motion", use: "pathLength, variants", url: MOTION }],
      tips: [
        "마친 단계는 눌러서 돌아갈 수 있어야 합니다. 입력한 내용도 그대로 남겨 두세요.",
        "단계 이름은 '1단계'가 아니라 할 일로 적으세요. '좌석 고르기'처럼 쓰면 됩니다.",
      ],
    },
    {
      id: "route",
      name: "길을 따라 나는 비행기",
      tag: "모션 패스(motion path)",
      summary: "비행기가 곡선 길을 따라가며 진행률을 보여 줍니다. 배송이나 이동처럼 출발과 도착이 있는 일에 씁니다.",
      hint: "막대를 끌어 진행률을 바꿔 보고, 출발도 눌러 보세요.",
      terms: [
        { en: "motion path", ko: "정해진 길을 따라 움직이는 방식입니다." },
        { en: "path progress", ko: "길이를 진행률로 쓰는 표시입니다." },
      ],
      prompt:
        "출발지와 도착지를 잇는 곡선을 점선으로 그리고, 비행기 아이콘이 진행률만큼 그 길을 따라가게 해 줘. 비행기 머리는 항상 나아가는 방향으로 돌려 줘. 지나온 길은 실선으로 채워 줘. 가운데에는 진행률을 숫자로 보여 주고, 폭이 흔들리지 않게 tabular-nums를 써 줘. 진행률이 바뀌면 1초 안팎으로 ease-in-out으로 이어서 움직이고, 실제 진행률보다 앞서 가지 않게 해 줘.",
      made: "SVG 곡선 위의 좌표와 각도를 계산해 비행기를 놓았습니다.",
      libs: [
        { name: "Motion", use: "useMotionValue, pathLength", url: MOTION },
        { name: "GSAP", use: "MotionPathPlugin", url: "https://gsap.com/docs/v3/Plugins/MotionPathPlugin/" },
      ],
      tips: [
        "실제 진행률을 모르면 이 표시를 쓰지 마세요. 꾸며 낸 진행률은 금방 들통납니다.",
        "그림만 두지 말고 '거의 도착했습니다' 같은 글도 함께 보여 주세요.",
      ],
    },
    {
      id: "in-button",
      name: "버튼 안에서 도는 원",
      tag: "버튼 스피너(button spinner)",
      summary: "누른 버튼 안에 원이 나타나고, 끝나면 체크로 바뀝니다. 버튼 크기가 그대로라 둘레가 밀리지 않습니다.",
      hint: "예약하기를 눌러 보세요.",
      terms: [
        { en: "button spinner", ko: "버튼 안에서 도는 로딩 표시입니다." },
        { en: "loading button", ko: "처리 중임을 버튼 안에서 알리는 버튼입니다." },
        { en: "inline spinner", ko: "글자 옆에 작게 도는 원입니다." },
      ],
      prompt:
        "버튼을 누르면 글자 왼쪽에 자리가 150ms 동안 열리며 도는 원이 나타나게 해 줘. 버튼의 폭과 높이는 바꾸지 마. 글자는 '예약하는 중'으로 바꾸고, 끝나면 원 자리에 체크가 280ms 동안 그려지며 '예약했습니다'로 바꿔 줘. 처리 중에는 여러 번 눌러도 한 번만 보내고, 초점은 버튼에 그대로 둬 줘. disabled 대신 aria-disabled와 aria-busy를 쓰고 상태를 스크린리더에도 알려 줘.",
      made: "원이 들어갈 자리의 폭을 CSS transition으로 열었습니다.",
      libs: [
        { name: "TanStack Query", use: "useMutation", url: QUERY },
        { name: "Motion", use: "AnimatePresence", url: MOTION },
      ],
      tips: [
        "글자를 지우고 원만 돌리면 무엇을 기다리는지 알 수 없습니다. 글자를 남기세요.",
        "실패했을 때 다시 누를 수 있는 상태로 꼭 돌아와야 합니다.",
      ],
    },
    {
      id: "ticket",
      name: "발권되는 탑승권",
      tag: "리빌 애니메이션(reveal animation)",
      summary: "종이가 네 번에 나눠 나오며 결과가 만들어지는 과정을 보여 줍니다. 짧은 기다림을 기대로 바꿉니다.",
      hint: "발권하기를 눌러 보세요.",
      terms: [
        { en: "reveal animation", ko: "가려 둔 내용을 조금씩 드러내는 움직임입니다." },
        { en: "receipt print animation", ko: "영수증이 인쇄되듯 나오는 움직임입니다." },
        { en: "stepped reveal", ko: "단계를 나눠 조금씩 드러내는 방식입니다." },
      ],
      prompt:
        "버튼을 누르면 기계 입구에서 탑승권이 인쇄되듯 나오게 해 줘. 한 번에 25%씩 네 번에 나눠, 한 번은 200ms 동안 ease-out으로 움직이고 250ms 간격으로 이어지게 해 줘. 종이 아래쪽은 톱니 모양으로 잘라 줘. 입구 위로 종이가 보이지 않게 가려 줘. 다 나오면 '탑승권이 나왔습니다'라고 스크린리더에 알려 주고, 움직임 줄이기 설정을 켠 사람에게는 한 번에 보여 줘.",
      made: "종이를 CSS translateY로 25%씩 내리고, 톱니는 clip-path로 잘랐습니다.",
      libs: [{ name: "Motion", use: "keyframes, times", url: MOTION }],
      tips: [
        "이미 끝난 일을 이 움직임 때문에 더 기다리게 하지 마세요. 전체 1초 안에서 끝내세요.",
        "자주 보는 화면에는 맞지 않습니다. 예약 완료처럼 드문 순간에만 쓰세요.",
      ],
    },
    {
      id: "pull",
      name: "당겨서 새로고침",
      tag: "풀 투 리프레시(pull to refresh)",
      summary: "목록을 아래로 당기면 원이 따라 내려오고, 놓으면 새 내용을 불러옵니다. 휴대폰에서 손에 익은 동작입니다.",
      hint: "목록을 아래로 당겼다 놓아 보세요. 새로고침 버튼도 됩니다.",
      terms: [
        { en: "pull to refresh", ko: "당겨서 새로고침입니다. 어디서나 통하는 이름입니다." },
        { en: "overscroll", ko: "맨 위에서 더 당긴 구간을 부르는 말입니다." },
      ],
      prompt:
        "목록 맨 위에서 아래로 당기면 새로고침되게 해 줘. 당길수록 뻑뻑해져서 최대 75px까지만 내려오고, 원은 당긴 만큼 돌게 해 줘. 56px 넘게 당기고 놓으면 그 자리에 멈춰 원이 계속 돌고, 덜 당기면 300ms 동안 제자리로 돌아가게 해 줘. 새 항목이 들어오면 맨 위에 넣고 테두리로 잠깐 표시해 줘. 스크롤이 맨 위가 아닐 때는 작동하지 않게 하고, 같은 일을 하는 새로고침 버튼도 넣어 줘.",
      made: "Pointer Events로 당긴 거리를 받아 점점 덜 움직이게 계산했습니다.",
      libs: [
        { name: "@use-gesture/react", use: "useDrag", url: "https://use-gesture.netlify.app" },
        { name: "TanStack Query", use: "refetch", url: QUERY },
      ],
      tips: [
        "휴대폰 브라우저에도 같은 기능이 있습니다. overscroll-behavior-y: contain으로 겹치지 않게 하세요.",
        "당기는 동작은 숨은 기능입니다. 버튼을 함께 두어야 누구나 쓸 수 있습니다.",
      ],
    },
    {
      id: "blur",
      name: "또렷해지는 사진",
      tag: "블러업(blur-up)",
      summary: "흐린 사진을 먼저 깔고, 원본이 오면 천천히 또렷해집니다. 빈칸을 보는 시간이 사라집니다.",
      hint: "다른 사진 불러오기를 눌러 보세요.",
      terms: [
        { en: "blur-up", ko: "흐린 사진에서 시작해 또렷해지는 방식입니다." },
        { en: "LQIP", ko: "아주 작은 사진을 먼저 보여 주는 방법의 줄임말입니다." },
        { en: "progressive image loading", ko: "사진을 점점 좋게 보여 주는 방식을 통틀어 부릅니다." },
      ],
      prompt:
        "사진을 불러오는 동안 아주 작은 흐린 사진을 먼저 보여 줘. 원본이 다 오면 흐림을 17px에서 0으로, 크기를 1.16배에서 1.02배로 750ms 동안 ease-in-out으로 바꿔 줘. 가로세로 비율을 미리 잡아 화면이 밀리지 않게 해 줘. 이미 받아 둔 사진이면 효과 없이 바로 보여 줘. 원본을 못 받으면 흐린 사진 위에 다시 불러오기 버튼을 보여 줘.",
      made: "CSS filter의 blur와 transform을 함께 바꿨습니다.",
      libs: [
        { name: "Next.js Image", use: "placeholder=\"blur\"", url: "https://nextjs.org/docs/app/api-reference/components/image" },
        { name: "Plaiceholder", use: "흐린 사진 만들기", url: "https://github.com/joe-bell/plaiceholder" },
      ],
      tips: [
        "첫 화면의 큰 사진에는 짧게 쓰세요. 또렷해지는 시간만큼 늦게 뜬 것처럼 느껴집니다.",
        "흐린 사진은 폭 10px 정도면 충분합니다. 크면 먼저 보여 주는 의미가 없습니다.",
      ],
    },
    {
      id: "confetti",
      name: "완료 체크와 색종이",
      tag: "컨페티(confetti)",
      summary: "긴 과정을 마친 순간 체크가 튀어나오고 색종이가 흩어집니다. 끝났다는 사실을 확실하게 알려 줍니다.",
      hint: "예약 마치기를 눌러 보세요.",
      terms: [
        { en: "confetti", ko: "색종이가 터지듯 흩어지는 효과입니다." },
        { en: "success animation", ko: "일이 잘 끝났음을 알리는 움직임입니다." },
      ],
      prompt:
        "예약이 끝나면 동그라미가 420ms 동안 살짝 튀며 나타나고, 140ms 뒤에 체크 선이 320ms 동안 그려지게 해 줘. 동시에 색종이 34개가 가운데에서 위로 솟았다가 떨어지며 1.2초 안에 사라지게 해 줘. 조각마다 방향과 회전을 다르게 해 줘. '예약을 마쳤습니다'는 체크 다음에 아래에서 9px 올라오며 보이게 해 줘. 움직임 줄이기 설정을 켠 사람에게는 색종이 없이 체크와 글만 보여 줘.",
      made: "조각 34개의 가로와 세로 움직임을 CSS 애니메이션 두 개로 나눴습니다.",
      libs: [
        { name: "canvas-confetti", use: "confetti()", url: "https://github.com/catdad/canvas-confetti" },
        { name: "Motion", use: "spring, pathLength", url: MOTION },
      ],
      tips: [
        "축하할 일에만 쓰세요. 저장이나 로그인처럼 매일 하는 일에 뿌리면 금방 질립니다.",
        "색종이가 다음 버튼을 가리거나 누르지 못하게 하면 안 됩니다.",
      ],
    },
    {
      id: "time-left",
      name: "남은 시간 막대",
      tag: "프로그레스 바(progress bar)",
      summary: "얼마나 됐는지와 얼마나 남았는지를 함께 보여 줍니다. 10초가 넘는 일이라면 기다릴지 다른 일을 할지 정하게 합니다.",
      hint: "일정표 받기를 누르고, 중간에 느린 연결로도 바꿔 보세요.",
      terms: [
        { en: "progress bar", ko: "끝을 아는 진행률 막대입니다." },
        { en: "ETA", ko: "예상 완료 시간의 줄임말입니다." },
      ],
      prompt:
        "10초가 넘는 내려받기에 진행률 막대와 남은 시간을 함께 보여 줘. 막대는 실제 받은 양만큼 차고, 절대 뒤로 가지 않게 해 줘. 남은 시간은 최근 속도로 계산하되 5초 단위로 올려서 '약 15초 남았습니다'처럼 보여 주고, 3초 이하면 '거의 다 됐습니다'로 바꿔 줘. 속도가 느려지면 이유도 함께 적어 줘. 취소 버튼을 항상 보여 주고, role=progressbar와 aria-valuenow를 넣어 줘.",
      made: "진행률은 requestAnimationFrame으로, 막대는 CSS translateX로 움직였습니다.",
      libs: [
        { name: "Base UI", use: "Progress", url: "https://base-ui.com" },
        { name: "NProgress", use: "화면 위쪽의 얇은 막대", url: "https://github.com/rstacruz/nprogress" },
      ],
      tips: [
        "남은 시간을 1초마다 바꾸면 늘었다 줄었다 해서 믿음이 떨어집니다. 단위를 크게 잡으세요.",
        "99%에서 오래 멈추지 않게 하세요. 마지막 처리 시간도 진행률에 넣어야 합니다.",
      ],
    },
    {
      id: "uploads",
      name: "파일마다 올라가는 목록",
      tag: "업로드 큐(upload queue)",
      summary: "여러 장을 올릴 때 파일마다 진행률을 따로 보여 줍니다. 무엇이 끝났고 무엇이 남았는지 바로 보입니다.",
      hint: "사진 3장 올리기를 눌러 보세요.",
      terms: [
        { en: "upload queue", ko: "올릴 파일이 차례로 늘어선 목록입니다." },
        { en: "per-file progress", ko: "파일마다 따로 보여 주는 진행률입니다." },
      ],
      prompt:
        "사진 여러 장을 올릴 때 파일마다 작은 사진, 이름, 얇은 진행률 막대를 한 줄로 보여 줘. 끝난 파일은 숫자 자리에 체크가 280ms 동안 그려지게 해 줘. 버튼에는 '3장 중 1장 올렸습니다'처럼 전체 상태를 보여 줘. 한 장이 실패해도 나머지는 계속 올리고, 실패한 줄에만 다시 시도 버튼을 보여 줘. 숫자 폭은 고정하고, 스크린리더에는 모두 끝났을 때 한 번만 알려 줘.",
      made: "막대는 CSS 배경 크기로 채우고, 체크는 stroke-dashoffset으로 그렸습니다.",
      libs: [{ name: "Uppy", use: "Dashboard", url: "https://uppy.io" }],
      tips: [
        "고른 사진을 기기에서 바로 작게 보여 주세요. 올라간 뒤에야 보이면 잘못 골랐는지 늦게 압니다.",
        "한꺼번에 모두 올리면 전부 느려집니다. 두세 장씩 나눠 올리세요.",
      ],
    },
    {
      id: "retry",
      name: "끊기면 다시 시도",
      tag: "이어받기(resumable download)",
      summary: "연결이 끊겨도 받은 만큼 남겨 두고 이어서 받습니다. 무엇이 잘못됐고 무엇을 누르면 되는지 한 화면에 있습니다.",
      hint: "지도 받기를 누르고, 끊기면 이어서 받아 보세요.",
      terms: [
        { en: "resumable download", ko: "끊긴 곳부터 이어서 받는 방식입니다." },
        { en: "retry state", ko: "실패한 뒤 다시 해 볼 수 있는 상태입니다." },
      ],
      prompt:
        "내려받다가 연결이 끊기면 막대를 그 자리에 멈추고 회색으로 바꾼 뒤 300ms 동안 좌우 6px로 한 번 흔들어 줘. '연결이 끊겼습니다'와 '60%까지 받아 두었습니다'를 보여 주고, 버튼은 '이어서 받기'로 바꿔 줘. 누르면 처음이 아니라 멈춘 곳부터 이어서 차게 해 줘. 자동으로는 1초, 2초, 4초 간격으로 세 번까지만 다시 시도하고, 그래도 안 되면 이 화면을 보여 줘. 오류 번호만 보여 주지 마.",
      made: "진행률을 그대로 두고 상태만 바꿔, 멈춘 값에서 다시 움직였습니다.",
      libs: [
        { name: "TanStack Query", use: "retry, retryDelay", url: QUERY },
        { name: "Uppy", use: "Tus, 이어서 올리기", url: "https://uppy.io" },
      ],
      tips: [
        "빨간색으로 크게 놀라게 하지 마세요. 받은 것이 남아 있다면 그 사실을 먼저 알려 주세요.",
        "결제처럼 두 번 처리되면 안 되는 일은 자동으로 다시 시도하면 안 됩니다.",
      ],
    },
    {
      id: "optimistic",
      name: "먼저 보여 주고 나중에 저장",
      tag: "낙관적 UI(optimistic UI)",
      summary: "누르자마자 결과를 보여 주고 저장은 뒤에서 합니다. 실패하면 되돌리고 이유를 알려 줍니다.",
      hint: "하트를 눌러 보고, 저장 실패 흉내를 켠 뒤에도 눌러 보세요.",
      terms: [
        { en: "optimistic UI", ko: "성공할 것으로 보고 화면을 먼저 바꾸는 방식입니다." },
        { en: "rollback", ko: "실패했을 때 앞 상태로 되돌리는 일입니다." },
      ],
      prompt:
        "하트를 누르면 서버의 답을 기다리지 말고 바로 채워 줘. 하트는 0.8배에서 1배로 300ms 동안 살짝 튀게 해 줘. 저장은 뒤에서 하고, 실패하면 앞 상태로 되돌리면서 줄을 300ms 동안 한 번 흔들고 '저장하지 못해 되돌렸습니다'라고 알려 줘. 빠르게 여러 번 누르면 마지막 상태만 저장해 줘. 버튼에는 aria-pressed를 넣어 줘. React라면 useOptimistic을 써도 돼.",
      made: "화면 상태와 저장된 상태를 따로 두고, 실패하면 저장된 상태로 돌렸습니다.",
      libs: [
        { name: "React", use: "useOptimistic", url: "https://react.dev/reference/react/useOptimistic" },
        { name: "TanStack Query", use: "onMutate, onError", url: QUERY },
      ],
      tips: [
        "거의 늘 성공하고 되돌리기 쉬운 일에만 쓰세요. 결제나 예약 확정에는 쓰면 안 됩니다.",
        "조용히 되돌리면 사용자는 자기가 잘못 눌렀다고 생각합니다. 꼭 글로 알려 주세요.",
      ],
    },
  ],
  notes: [
    {
      heading: "왜 1초와 10초인가요",
      body: [
        "닐슨 노먼 그룹은 반응 시간의 한계를 0.1초, 1초, 10초로 나눕니다. 1초 안에 끝나는 일에 도는 원을 띄우면 번쩍이기만 해서 오히려 방해가 됩니다. 10초가 넘으면 집중이 끊기므로 얼마나 남았는지 알려 주는 표시를 권합니다.",
        "그 사이의 몇 초는 들어올 내용의 모양을 아느냐로 고르세요. 목록이나 카드처럼 모양을 알면 뼈대를, 저장이나 예약처럼 결과가 한 줄이면 버튼 안의 원을 쓰면 됩니다.",
      ],
    },
    {
      heading: "빠르게 만드는 일이 먼저입니다",
      body: [
        "로딩 표시는 기다림을 견디게 할 뿐 줄여 주지 않습니다. 필요한 만큼만 불러오고, 한 번 받은 것은 다시 받지 않게 한 다음 표시를 다듬으세요.",
        "프롬프트를 붙여 넣을 때는 보통 몇 초 걸리는 일인지 함께 적어 주세요. 예를 들어 '검색이 3초쯤 걸려. 결과 목록에 적용해 줘.'라고 적으면 맞는 방법을 고릅니다.",
      ],
    },
  ],
  faq: [
    {
      question: "뼈대와 도는 원 가운데 무엇을 써야 하나요?",
      answer: "들어올 내용의 자리를 알면 뼈대가 낫습니다. 화면이 밀리지 않고 무엇이 올지 짐작할 수 있습니다. 자리를 정하기 어렵거나 버튼 하나의 일이라면 도는 원이 간단합니다.",
    },
    {
      question: "실제 진행률을 알 수 없으면 어떻게 하나요?",
      answer: "퍼센트를 지어내지 말고 지금 하는 일을 글로 알려 주세요. '항공사에 연결하는 중', '요금을 비교하는 중'처럼 단계가 바뀌면 멈추지 않았다는 사실을 알 수 있습니다.",
    },
    {
      question: "움직임 줄이기 설정을 켜면 로딩 표시도 사라지나요?",
      answer: "사라지지 않습니다. 진행률과 글은 꼭 필요한 정보라 그대로 보여 줍니다. 이 화면에서는 지나가는 빛, 흔들림, 색종이를 빼고 도는 원은 천천히 돌게 했습니다.",
    },
  ],
  sources: [
    { label: "Nielsen Norman Group, Response Times: The 3 Important Limits", url: "https://www.nngroup.com/articles/response-times-3-important-limits/" },
    { label: "Nielsen Norman Group, Progress Indicators", url: "https://www.nngroup.com/articles/progress-indicators/" },
  ],
  skill: {
    name: "loading-interactions",
    description: "불러오기, 저장, 올리기처럼 기다리는 화면에 로딩 표시와 완료, 실패 마이크로인터랙션을 넣거나 다듬을 때 사용합니다. 로딩 12종의 값과 예외를 담고 있습니다.",
    example: "항공권 검색 결과에 자리를 잡아 두는 뼈대를 적용해 줘",
  },
};
