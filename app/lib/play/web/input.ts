/* 플레이그라운드 입력란. 움직임 값은 영상과 같은 값이다.
   라이브러리 이름과 라이선스는 2026-12-25 npm 등록 정보로 확인했다. */
import type { PlayEpisode } from "./types";

const HOOK_FORM = { name: "React Hook Form", url: "https://react-hook-form.com" };
const MASKITO = { name: "Maskito", url: "https://maskito.dev" };
const MOTION = "https://motion.dev/docs/react";

export const INPUT: PlayEpisode = {
  slug: "input",
  topic: "입력란",
  heading: "입력란 마이크로인터랙션 12종",
  lead: "직접 입력해 보고, 마음에 드는 움직임을 프롬프트, 스킬, 라이브러리로 내 프로젝트에 적용하세요.",
  seo: {
    title: "입력란 UI 인터랙션 12종 | 써 보고 프롬프트 복사",
    description: "오류 안내, 인증번호, 카드 번호처럼 폼에 쓰는 움직임 12종을 체험합니다. 요소마다 명칭과 라이브러리, AI용 프롬프트를 담았습니다.",
  },
  ogTitle: "입력란 마이크로인터랙션 12종",
  choice: {
    label: "오류를 알리는 때",
    start: 1,
    options: [
      { name: "치는 중", say: "치는 도중에 빨갛게 하면 안 됩니다." },
      { name: "칸을 나갈 때", say: "칸을 나갈 때 알려 주세요.", note: "0.2초" },
      { name: "제출한 뒤", say: "다 내고 나서 알려 줘도 안 됩니다." },
    ],
  },
  items: [
    {
      id: "float-label",
      name: "위로 올라가는 이름표",
      tag: "플로팅 라벨(floating label)",
      summary: "칸을 누르면 안에 있던 이름이 작아지며 위로 올라갑니다. 다 채운 뒤에도 무슨 칸인지 보입니다.",
      hint: "번호를 몇 자리만 넣고 다음 칸을 눌러 보세요. 아래에서 오류를 알리는 때도 바꿀 수 있습니다. 입력한 내용은 이 기기 밖으로 나가지 않습니다.",
      terms: [
        { en: "floating label", ko: "떠오르는 이름표입니다. 가장 널리 쓰는 이름입니다." },
        { en: "inline validation", ko: "칸 바로 아래에서 맞고 틀림을 알려 주는 방식입니다." },
        { en: "validate on blur", ko: "칸을 나갈 때 검사한다는 뜻입니다." },
      ],
      prompt:
        "입력란의 이름표가 칸 안에 있다가, 누르거나 글자가 있으면 위로 12px 올라가며 0.765배로 작아지게 해 줘. 200ms 동안 ease-out으로 움직여 줘. 오류는 치는 중에 띄우지 말고 칸을 나갈 때 검사해 줘. 안내는 칸 바로 아래에서 200ms 동안 나타나고, '숫자 두 자리가 빠졌습니다'처럼 무엇을 고칠지 적어 줘. 한번 틀린 뒤에는 고치는 즉시 안내를 지워 줘. 안내 자리는 미리 비워 아래 칸이 밀리지 않게 하고, aria-invalid와 aria-describedby로 이어 줘.",
      made: "CSS의 :placeholder-shown으로 글자가 있는지 알아내고 transform으로 옮겼습니다.",
      libs: [
        { ...HOOK_FORM, use: "mode: \"onTouched\"" },
        { name: "Zod", use: "검사 규칙과 안내 문구", url: "https://zod.dev" },
      ],
      tips: [
        "비밀번호 조건처럼 규칙이 여러 개인 칸은 예외입니다. 치는 동안 맞춘 조건을 바로 보여 주세요.",
        "빈칸을 지나치기만 했을 때는 빨갛게 하지 마세요. 아직 쓰지 않았을 뿐입니다.",
      ],
    },
    {
      id: "auto-split",
      name: "알아서 끊어 주는 번호",
      tag: "인풋 마스크(input mask)",
      summary: "숫자만 치면 줄표가 제자리에 들어갑니다. 줄표를 넣어야 하는지 고민하지 않게 합니다.",
      hint: "숫자를 이어서 쳐 보세요. 예시 넣기를 눌러도 됩니다. 입력한 내용은 이 기기 밖으로 나가지 않습니다.",
      terms: [
        { en: "input mask", ko: "정해진 모양으로 다듬어 주는 입력란입니다." },
        { en: "auto-formatting", ko: "치는 대로 모양을 맞춰 주는 기능입니다." },
      ],
      prompt:
        "휴대폰 번호 칸에 숫자만 쳐도 3자리, 4자리, 4자리마다 줄표가 바로 들어가게 해 줘. 줄표를 직접 치거나 '010 1234 5678'을 붙여 넣어도 똑같이 정리해 줘. 가운데 숫자를 고쳐도 커서가 끝으로 튀지 않고 치던 자리에 남게 해 줘. 지울 때는 줄표에 막히지 않게 해 줘. 휴대폰에서는 숫자 자판이 열리게 inputmode=\"numeric\"을 쓰고, 저장할 때는 숫자만 보내 줘.",
      made: "커서 앞의 숫자 개수를 세어 두었다가 줄표를 넣은 뒤 같은 자리로 돌려놓았습니다.",
      libs: [
        { ...MASKITO, use: "Phone kit" },
        { name: "react-number-format", use: "PatternFormat", url: "https://s-yadav.github.io/react-number-format/docs/intro" },
        { name: "libphonenumber-js", use: "AsYouType, 나라별 번호", url: "https://gitlab.com/catamphetamine/libphonenumber-js" },
      ],
      tips: [
        "type=\"number\"를 쓰지 마세요. 맨 앞의 0이 사라지고 화살표가 생깁니다.",
        "해외 번호도 받는다면 자리를 고정하지 마세요. 나라마다 끊는 자리가 다릅니다.",
      ],
    },
    {
      id: "valid-check",
      name: "맞으면 그려지는 체크",
      tag: "인라인 검증(inline validation)",
      summary: "올바르게 채운 순간 체크가 그려집니다. 틀렸다는 말만큼 맞았다는 말도 다음 칸으로 가는 힘이 됩니다.",
      hint: "이메일을 입력하거나 예시 넣기를 눌러 보세요.",
      terms: [
        { en: "inline validation", ko: "제출하기 전에 칸마다 맞고 틀림을 알려 주는 방식입니다." },
        { en: "positive validation", ko: "맞았다는 사실을 알려 주는 검사입니다." },
        { en: "success state", ko: "올바르게 채운 상태를 부르는 이름입니다." },
      ],
      prompt:
        "이메일이 올바른 모양이 되는 순간 칸 오른쪽에 동그라미가 0에서 1배로 340ms 동안 살짝 튀며 나타나고, 80ms 뒤에 체크 선이 280ms 동안 그려지게 해 줘. 테두리 색도 함께 바꿔 줘. 아래에는 '예매 내역을 이 주소로 보냅니다'처럼 다음에 생길 일을 적어 줘. 다시 틀린 모양이 되면 체크만 조용히 지우고, 빨간 표시는 칸을 나갈 때 해 줘. 색만으로 알리지 말고 글도 함께 바꿔 줘.",
      made: "동그라미는 CSS scale로, 체크 선은 stroke-dashoffset으로 그렸습니다.",
      libs: [
        { ...HOOK_FORM, use: "formState, dirtyFields" },
        { name: "Motion", use: "pathLength", url: MOTION },
      ],
      tips: [
        "이름처럼 틀릴 수 없는 칸에는 체크를 달지 마세요. 칸마다 반짝이면 눈이 피곤합니다.",
        "모양이 맞아도 실제로 있는 주소인지는 모릅니다. 확인 메일을 함께 쓰세요.",
      ],
    },
    {
      id: "card-number",
      name: "따라 써지는 카드",
      tag: "라이브 프리뷰(live preview)",
      summary: "입력한 번호가 카드 그림에 바로 써지고, 카드는 치는 만큼 천천히 돕니다. 실물 카드와 맞춰 보기 쉽습니다.",
      hint: "실제 카드 번호 말고 0을 이어서 쳐 보세요. 예시를 눌러도 됩니다. 입력한 내용은 이 기기 밖으로 나가지 않습니다.",
      terms: [
        { en: "live preview", ko: "입력한 값이 카드 그림에 바로 보이는 방식입니다." },
        { en: "interactive credit card form", ko: "예제를 찾을 때 많이 쓰는 이름입니다." },
      ],
      prompt:
        "카드 번호를 치면 위에 있는 카드 그림에 같은 숫자가 동시에 써지게 해 줘. 아직 치지 않은 자리는 점으로 보여 주고, 네 자리마다 띄워 줘. 카드는 치는 만큼 rotateY가 -16도에서 16도까지 200ms씩 부드럽게 돌게 해 줘. 숫자 폭은 tabular-nums로 고정해 줘. 입력란에는 autocomplete=\"cc-number\"와 inputmode=\"numeric\"을 넣어 줘. 카드 그림은 스크린리더가 읽지 않게 하고, 움직임 줄이기 설정을 켜면 돌지 않게 해 줘.",
      made: "입력한 개수를 각도로 바꿔 CSS rotateY에 넘겼습니다.",
      libs: [
        { ...MASKITO, use: "Card number" },
        { name: "Motion", use: "useSpring", url: MOTION },
      ],
      tips: [
        "카드 번호를 직접 저장하지 마세요. 실제 결제에서는 결제 회사가 주는 입력란을 써야 합니다.",
        "그림이 입력란을 화면 밖으로 밀어내면 안 됩니다. 자판이 열린 높이에서도 확인하세요.",
      ],
    },
    {
      id: "otp",
      name: "넘어가는 인증번호",
      tag: "OTP 인풋(OTP input)",
      summary: "숫자를 넣을 때마다 다음 칸으로 넘어가고, 다 채우면 물결처럼 한 번 움직입니다. 확인 버튼을 누를 필요가 없습니다.",
      hint: "아무 숫자나 6개 넣어 보세요. 예시 넣기를 눌러도 됩니다.",
      terms: [
        { en: "OTP input", ko: "한 번만 쓰는 번호를 넣는 칸입니다. 라이브러리에서 찾을 때 이 말을 쓰세요." },
        { en: "verification code", ko: "화면 문구에서 많이 쓰는 이름입니다." },
      ],
      prompt:
        "인증번호 6자리를 칸 여섯 개로 보여 줘. 단, 실제 입력란은 하나만 두고 칸은 그림으로 그려 줘. 그래야 붙여 넣기와 지우기, 문자 자동 채우기가 돼. 숫자는 0.5배에서 1배로 300ms 동안 튀며 나타나게 해 줘. 다 채우면 칸이 30ms씩 늦게 10px 올라갔다 내려오는 물결을 250ms 동안 보여 주고 바로 확인해 줘. autocomplete=\"one-time-code\"와 inputmode=\"numeric\"을 넣어 줘. 틀리면 지우고 첫 칸부터 다시 받게 해 줘.",
      made: "투명한 입력란 하나를 칸 위에 겹쳤습니다.",
      libs: [{ name: "input-otp", use: "OTPInput", url: "https://input-otp.rodz.dev/" }],
      tips: [
        "입력란을 여섯 개로 나누면 붙여 넣기와 스크린리더 사용이 어려워집니다.",
        "다시 받기 버튼과 남은 시간을 가까이에 두세요. 문자가 늦게 오는 일이 많습니다.",
      ],
    },
    {
      id: "password-rules",
      name: "채워지는 비밀번호 조건",
      tag: "비밀번호 강도(password strength)",
      summary: "조건을 맞출 때마다 체크와 막대가 하나씩 찹니다. 다 쓰고 나서 거절당하는 일이 없어집니다.",
      hint: "실제로 쓰는 비밀번호 말고 아무 글자나 넣어 보세요. 입력한 내용은 이 기기 밖으로 나가지 않습니다.",
      terms: [
        { en: "password strength", ko: "얼마나 튼튼한지 막대로 보여 주는 표시입니다." },
        { en: "password requirements checklist", ko: "비밀번호 조건을 목록으로 보여 주는 부품입니다." },
      ],
      prompt:
        "새 비밀번호 칸 아래에 조건 세 개(8자 이상, 숫자 넣기, 기호 넣기)를 처음부터 보여 줘. 치는 동안 맞춘 조건은 바로 진해지고, 체크가 0.7배에서 1배로 320ms 동안 튀게 해 줘. 막대 세 칸은 맞춘 개수만큼 200ms 동안 왼쪽부터 차게 해 줘. 못 맞춘 조건을 빨갛게 하지 말고 회색으로 둬 줘. 붙여 넣기를 막지 말고, autocomplete=\"new-password\"를 넣어 줘. 스크린리더에는 맞춘 개수를 알려 줘.",
      made: "막대는 CSS translateX로 채우고, 체크는 keyframes로 튀게 했습니다.",
      libs: [
        { name: "zxcvbn-ts", use: "튼튼한 정도 계산", url: "https://github.com/zxcvbn-ts/zxcvbn" },
        { name: "Zod", use: "조건 검사", url: "https://zod.dev" },
      ],
      tips: [
        "막대는 맞춘 조건의 수일 뿐 안전하다는 뜻이 아닙니다. 흔한 비밀번호는 따로 막으세요.",
        "조건을 늘리기보다 길게 쓰게 하는 편이 낫습니다. 조건은 세 개를 넘기지 마세요.",
      ],
    },
    {
      id: "count-ring",
      name: "남은 글자 수를 세는 원",
      tag: "글자 수 카운터(character counter)",
      summary: "글을 쓸수록 원이 차고, 8자가 남으면 색이 바뀝니다. 읽지 않아도 얼마나 남았는지 느껴집니다.",
      hint: "30자를 넘겨 보세요. 글은 잘리지 않습니다.",
      terms: [
        { en: "character counter", ko: "글자 수를 세어 주는 표시입니다." },
        { en: "circular progress", ko: "둥근 진행률 표시입니다." },
      ],
      prompt:
        "후기를 쓰는 칸 오른쪽 아래에 둥근 원을 두고, 쓴 글자 수만큼 원이 차게 해 줘. 가운데에는 남은 글자 수를 숫자로 보여 줘. 30자 기준이고, 8자가 남으면 원이 주황으로 바뀌며 1.12배로 한 번만 커졌다 돌아오게 해 줘. 30자를 넘겨도 글을 자르지 말고 빨간 숫자로 '-3'처럼 넘친 만큼 보여 줘. 한글과 이모지도 한 글자로 세 줘. 스크린리더에는 8자가 남은 뒤부터만 알려 줘.",
      made: "SVG 원의 stroke-dashoffset에 비율을 넣었습니다.",
      libs: [{ name: "react-circular-progressbar", use: "CircularProgressbar", url: "https://github.com/kevinsqi/react-circular-progressbar" }],
      tips: [
        "넘는 순간 입력을 막으면 붙여 넣은 글의 끝이 사라집니다. 넘친 만큼 보여 주고 고치게 하세요.",
        "서버에서 세는 방법과 맞추세요. 이모지는 화면과 서버의 글자 수가 다를 때가 많습니다.",
      ],
    },
    {
      id: "tags",
      name: "태그로 바뀌는 단어",
      tag: "태그 인풋(tag input)",
      summary: "단어를 치고 엔터를 누르면 알약 모양으로 바뀝니다. 여러 값을 한 칸에서 받을 때 씁니다.",
      hint: "단어를 치고 엔터나 넣기를 눌러 보세요. 빈칸에서 지우기 키를 누르면 마지막 태그가 지워집니다.",
      terms: [
        { en: "tag input", ko: "단어를 태그로 바꾸는 입력란입니다." },
        { en: "chips", ko: "작은 알약 모양 부품입니다. 머티리얼 계열에서 쓰는 이름입니다." },
        { en: "token field", ko: "같은 부품을 부르는 다른 이름입니다." },
      ],
      prompt:
        "단어를 치고 엔터나 쉼표를 누르면 알약 모양 태그로 바뀌게 해 줘. 태그는 0.8배에서 1배로 340ms 동안 살짝 튀며 나타나게 해 줘. 한글을 조합하는 중의 엔터는 무시해서 마지막 글자가 한 번 더 들어가지 않게 해 줘. 같은 단어는 두 번 넣지 말고, 빈칸에서 지우기 키를 누르면 마지막 태그를 지워 줘. 태그마다 지우기 버튼을 넣고, 휴대폰을 위해 넣기 버튼도 따로 둬 줘. 넣고 지운 일은 스크린리더에 알려 줘.",
      made: "입력란과 태그를 한 줄에 놓고, 엔터를 누를 때 isComposing을 확인했습니다.",
      libs: [
        { name: "Emblor", use: "TagInput", url: "https://emblor.jaleelbennett.com" },
        { name: "React Aria Components", use: "TagGroup", url: "https://react-aria.adobe.com" },
      ],
      tips: [
        "한글 조합 처리를 빼면 '주말'을 넣을 때 '말' 태그가 하나 더 생깁니다. 꼭 한글로 시험하세요.",
        "칸을 나갈 때 치던 단어를 버리지 마세요. 태그로 바꾸거나 그대로 남겨 두세요.",
      ],
    },
    {
      id: "reveal",
      name: "비밀번호 보이기",
      tag: "비밀번호 토글(password toggle)",
      summary: "눈 모양을 누르면 가려진 글자가 보이고 사선이 지워집니다. 휴대폰에서 잘못 친 글자를 바로 찾게 합니다.",
      hint: "눈 모양을 눌러 보세요.",
      terms: [
        { en: "password toggle", ko: "비밀번호를 보이고 숨기는 버튼입니다." },
        { en: "reveal password", ko: "같은 기능을 짧게 부르는 말입니다." },
      ],
      prompt:
        "비밀번호 칸 오른쪽에 눈 모양 버튼을 넣어 줘. 누르면 글자가 보이고, 눈 위의 사선이 200ms 동안 지워지게 해 줘. 다시 누르면 사선이 그려지며 가려 줘. 바꿔도 커서 자리와 초점은 입력란에 그대로 두고, 자판이 닫히지 않게 해 줘. 버튼 크기는 44px 이상으로 하고, 이름은 '비밀번호 보기'로 고정한 채 aria-pressed로 상태를 알려 줘. 양식을 보낼 때는 다시 가려 줘.",
      made: "입력란의 type을 바꾸고, 사선은 SVG stroke-dashoffset으로 그렸습니다.",
      libs: [
        { name: "Radix Primitives", use: "Password Toggle Field", url: "https://www.radix-ui.com/primitives" },
        { name: "Motion", use: "pathLength", url: MOTION },
      ],
      tips: [
        "처음에는 늘 가려 두세요. 여럿이 보는 화면일 수 있습니다.",
        "보이기 버튼이 있으면 비밀번호를 두 번 묻지 않아도 됩니다.",
      ],
    },
    {
      id: "auto-grow",
      name: "늘어나는 메모 칸",
      tag: "텍스트에어리어(textarea)",
      summary: "한 줄로 시작해 쓰는 만큼 늘어납니다. 짧은 글에는 작고, 긴 글도 한눈에 보입니다.",
      hint: "여러 줄을 써 보거나 예시 넣기를 눌러 보세요. 다섯 줄이 넘으면 안에서 넘어갑니다.",
      terms: [
        { en: "textarea", ko: "여러 줄을 입력하는 HTML 요소입니다." },
        { en: "auto-resizing textarea", ko: "글에 맞춰 높이가 바뀌는 칸입니다." },
        { en: "field-sizing", ko: "같은 일을 하는 새 CSS 속성입니다." },
      ],
      prompt:
        "요청 사항 칸을 한 줄 높이로 시작하고, 글이 늘면 높이가 150ms 동안 ease-out으로 따라 늘어나게 해 줘. 다섯 줄까지만 늘리고 그 뒤에는 칸 안에서 스크롤되게 해 줘. 글을 지우면 다시 줄어들게 해 줘. 지원하는 브라우저에서는 CSS field-sizing: content를 쓰고, 아니면 scrollHeight로 높이를 재 줘. 높이가 바뀔 때 화면 전체가 튀지 않게 하고, 사용자가 줄바꿈한 내용은 그대로 보관해 줘.",
      made: "scrollHeight로 필요한 높이를 재고 CSS transition으로 늘렸습니다.",
      libs: [{ name: "react-textarea-autosize", use: "minRows, maxRows", url: "https://github.com/Andarist/react-textarea-autosize" }],
      tips: [
        "끝없이 늘어나게 두면 아래 버튼이 화면 밖으로 밀립니다. 최대 높이를 꼭 정하세요.",
        "긴 글을 바라는 칸이라면 처음부터 크게 두세요. 칸의 크기가 쓸 분량을 알려 줍니다.",
      ],
    },
    {
      id: "clear",
      name: "한 번에 지우기",
      tag: "클리어 버튼(clear button)",
      summary: "글자가 있을 때만 지우기 버튼이 나타나고, 누르면 글이 옆으로 흩어지며 비워집니다. 실수로 지워도 되돌릴 수 있습니다.",
      hint: "오른쪽 버튼으로 지운 다음 되돌리기를 눌러 보세요.",
      terms: [
        { en: "clear button", ko: "입력한 내용을 비우는 버튼입니다." },
        { en: "clearable input", ko: "지우기 버튼이 달린 입력란입니다." },
      ],
      prompt:
        "검색 칸에 글자가 있을 때만 오른쪽에 지우기 버튼이 0.7배에서 1배로 160ms 동안 나타나게 해 줘. 누르면 글자가 160ms 동안 왼쪽으로 16px 밀리며 사라지고 칸이 비워지게 해 줘. 지운 뒤에는 초점을 입력란에 둬서 바로 다시 칠 수 있게 해 줘. 옆에 '되돌리기' 버튼을 보여 주고, 새로 치기 시작하면 없애 줘. 누르는 영역은 44px 이상으로 하고, 버튼 이름은 '입력한 내용 지우기'로 해 줘.",
      made: "지운 글자를 같은 자리에 잠깐 겹쳐 놓고 CSS 애니메이션으로 밀어냈습니다.",
      libs: [
        { name: "React Aria Components", use: "SearchField", url: "https://react-aria.adobe.com" },
        { name: "Motion", use: "AnimatePresence", url: MOTION },
      ],
      tips: [
        "이름이나 주소처럼 다시 쓰기 힘든 칸에는 넣지 마세요. 검색 칸에 가장 잘 맞습니다.",
        "버튼이 나타날 자리를 미리 비워 두세요. 글자가 버튼 밑으로 들어가면 안 됩니다.",
      ],
    },
    {
      id: "suggest",
      name: "추천 검색어",
      tag: "자동완성(autocomplete)",
      summary: "치는 대로 추천이 바뀌고, 화살표와 엔터로 고릅니다. 끝까지 치지 않아도 원하는 말을 찾습니다.",
      hint: "칸을 누르고 뮤지컬이나 주말을 입력해 보세요. 화살표 키로도 고를 수 있습니다.",
      terms: [
        { en: "autocomplete", ko: "입력을 대신 채워 주는 기능입니다." },
        { en: "combobox", ko: "입력란과 목록이 붙은 부품입니다. 접근성 문서에서 쓰는 이름입니다." },
      ],
      prompt:
        "검색 칸을 누르면 아래에 추천 검색어가 180ms 동안 위에서 6px 내려오며 열리게 해 줘. 치는 대로 추천을 바꾸고, 맞은 글자는 형광펜처럼 표시해 줘. 위아래 화살표로 고르고 엔터로 넣고 Esc로 닫히게 해 줘. 한글을 조합하는 중의 엔터는 무시해 줘. 추천을 눌러도 입력란의 초점이 사라지지 않게 해 줘. role=\"combobox\"와 aria-activedescendant를 써 줘. 서버에서 받아 온다면 200ms를 기다렸다가 묻고, 늦게 온 앞의 답은 버려 줘.",
      made: "초점은 입력란에 두고 aria-activedescendant로 고른 항목만 옮겼습니다.",
      libs: [
        { name: "Downshift", use: "useCombobox", url: "https://downshift-js.com" },
        { name: "Base UI", use: "Autocomplete, Combobox", url: "https://base-ui.com" },
        { name: "cmdk", use: "명령 메뉴 검색", url: "https://github.com/pacocoursey/cmdk" },
      ],
      tips: [
        "첫 추천을 저절로 고르지 마세요. 치던 말 그대로 찾고 싶은 사람이 엔터를 누르면 엉뚱한 말이 들어갑니다.",
        "휴대폰에서는 자판이 화면 절반을 가립니다. 추천은 네다섯 개까지만 보여 주세요.",
      ],
    },
  ],
  notes: [
    {
      heading: "왜 칸을 나갈 때 알려 주나요",
      body: [
        "아직 다 치지 않았는데 틀렸다고 하면 사용자는 하던 일을 멈춥니다. 다 내고 나서 한꺼번에 알려 주면 어디가 틀렸는지 다시 찾아가야 합니다. 칸을 나가는 순간은 다 썼다는 신호라서, 바로 옆에서 바로 고칠 수 있습니다.",
        "닐슨 노먼 그룹과 베이마드 연구소도 칸을 떠난 뒤에 알리라고 권합니다. 대신 한번 틀린 칸은 고치는 즉시 안내를 지워야 합니다. 새 비밀번호처럼 규칙이 복잡한 칸은 치는 동안 도와주는 편이 낫습니다.",
      ],
    },
    {
      heading: "안내 문구가 움직임보다 중요합니다",
      body: [
        "'올바르지 않은 형식입니다'보다 '숫자 두 자리가 빠졌습니다'가 빨리 고치게 합니다. 무엇이 잘못됐는지가 아니라 무엇을 하면 되는지 적으세요.",
        "프롬프트를 붙여 넣을 때는 칸의 이름과 규칙을 함께 적어 주세요. 예를 들어 '휴대폰 번호 칸이야. 국내 번호 11자리만 받아.'라고 적으면 안내 문구까지 알맞게 만들어 줍니다.",
      ],
    },
  ],
  faq: [
    {
      question: "입력한 내용이 어딘가에 저장되나요?",
      answer: "저장되지 않습니다. 예시에 입력한 내용은 이 기기 밖으로 나가지 않고, 다른 요소로 넘어가거나 화면을 닫으면 사라집니다. 방문 통계에는 어떤 요소의 프롬프트를 복사했는지만 남고 입력한 내용은 담기지 않습니다.",
    },
    {
      question: "오류를 색으로만 알려도 되나요?",
      answer: "안 됩니다. 색을 구분하기 어려운 사람이 있으므로 글과 아이콘을 함께 보여 주세요. 스크린리더를 위해 aria-invalid와 aria-describedby로 안내 글을 입력란에 이어 주세요.",
    },
    {
      question: "한글을 입력할 때 따로 챙길 것이 있나요?",
      answer: "한글은 글자를 조합하는 과정이 있습니다. 조합 중에 엔터나 검사를 처리하면 마지막 글자가 두 번 들어가거나 목록이 깜빡입니다. 키를 처리하기 전에 isComposing을 확인하세요.",
    },
  ],
  sources: [
    { label: "Nielsen Norman Group, Design Guidelines for Errors in Forms", url: "https://www.nngroup.com/articles/errors-forms-design-guidelines/" },
    { label: "Baymard Institute, Inline Form Validation", url: "https://baymard.com/blog/inline-form-validation" },
  ],
  skill: {
    name: "input-interactions",
    description: "입력란과 폼에 오류 안내, 자동 서식, 확인 표시 같은 마이크로인터랙션을 넣거나 다듬을 때 사용합니다. 입력란 12종의 값과 예외를 담고 있습니다.",
    example: "예매 양식의 휴대폰 번호 칸에 알아서 끊어 주는 번호를 적용해 줘",
  },
};
