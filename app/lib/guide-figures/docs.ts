/* 문서·이미지 · QR 코드 */
import type { GuideFigureMap } from "./types";

export const DOCS_FIGURES: GuideFigureMap = {
  "character-counter": {
    ko: {
      caption: "글을 붙여 넣으면 집계와 SNS 남은 분량이 바로 바뀝니다.",
      parts: [
        { t: "text", label: "텍스트 입력", value: "가볍게 들고 다니는 데일리 백. 노트북 수납 칸과 방수 원단으로 출퇴근길에도 편하게 쓸 수 있어요.", m: 1 },
        { t: "stats", items: [{ label: "글자 수", value: "55" }, { label: "(공백 제외)", value: "41" }, { label: "바이트", value: "133" }], m: 2 },
        { t: "rows", title: "SNS 글자 수 제한", items: [{ label: "X (Twitter) · 280", value: "225 남음", tone: "ok" }, { label: "Instagram · 2,200", value: "2,145 남음", tone: "ok" }], m: 3 },
      ],
      notes: [
        { title: "텍스트 입력", body: "직접 쓰거나 다른 곳에서 쓴 초안을 붙여 넣으세요. 입력하는 동안 숫자가 계속 바뀌고, 입력한 글은 이 기기 밖으로 나가지 않습니다." },
        { title: "글자 수 · 공백 제외 · 바이트", body: "제출처가 공백을 세는지, 바이트로 제한하는지 먼저 확인하고 그 기준의 숫자를 보세요. 단어·문장·줄 수도 같은 영역에 있습니다." },
        { title: "SNS 글자 수 제한", body: "플랫폼별 한도에서 남은 분량을 보여줍니다. 한도를 넘으면 초과로 바뀌니 그만큼 줄이면 됩니다." },
      ],
    },
    en: {
      caption: "Paste your text and the counts and social limits update immediately.",
      parts: [
        { t: "text", label: "Text input", value: "A light everyday bag with a laptop sleeve and water-resistant fabric for the daily commute.", m: 1 },
        { t: "stats", items: [{ label: "Characters", value: "91" }, { label: "(no spaces)", value: "77" }, { label: "Bytes", value: "91" }], m: 2 },
        { t: "rows", title: "Social media limits", items: [{ label: "X (Twitter) · 280", value: "189 left", tone: "ok" }, { label: "Instagram · 2,200", value: "2,109 left", tone: "ok" }], m: 3 },
      ],
      notes: [
        { title: "Text input", body: "Type here or paste a draft from elsewhere. The numbers update as you type, and your text stays on this device." },
        { title: "Characters · no spaces · bytes", body: "Check whether the destination counts spaces or limits bytes, then read the matching number. Word, sentence and line counts sit in the same area." },
        { title: "Social media limits", body: "Shows how much room is left on each platform. Past the limit the label switches to over, so trim by that amount." },
      ],
    },
  },

  "pdf-tools/merge": {
    ko: {
      caption: "합칠 PDF를 추가하고 순서를 정한 뒤 한 파일로 받습니다.",
      parts: [
        { t: "tabs", items: ["PDF 합치기", "PDF 나누기", "PDF 회전", "페이지 삭제"], m: 1 },
        { t: "drop", title: "PDF 파일 선택", hint: "여기에 끌어다 놓을 수도 있어요 · 최대 30개 · 파일당 100MB", m: 2 },
        { t: "rows", title: "합칠 순서 · 2", items: [{ label: "1. 계약서.pdf", value: "8페이지" }, { label: "2. 부속서류.pdf", value: "4페이지" }], m: 3 },
        { t: "buttons", items: ["PDF 합치기"], m: 4 },
      ],
      notes: [
        { title: "작업 탭", body: "PDF 합치기 탭을 고르세요. 탭을 바꾸면 이 탭에 추가한 파일은 남지 않으니, 합치기를 마친 뒤 넘어가세요." },
        { title: "PDF 파일 선택", body: "합칠 PDF를 두 개 이상 추가합니다. 고른 파일은 이 기기 안에서만 열리고 어디에도 올라가지 않습니다." },
        { title: "합칠 순서", body: "끌어서 옮기거나 위·아래 버튼으로 완성본에서 읽힐 순서를 정하세요. 합친 결과의 총 페이지 수(여기서는 12페이지)도 함께 보입니다." },
        { title: "PDF 합치기", body: "실행 후 합친 PDF를 내려받아 열고, 페이지가 정한 순서대로인지 확인하세요." },
      ],
    },
    en: {
      caption: "Add the PDFs, set their order, then download one combined file.",
      parts: [
        { t: "tabs", items: ["Merge PDF", "Split PDF", "Rotate PDF", "Delete Pages"], m: 1 },
        { t: "drop", title: "Choose PDF files", hint: "Or drag files here · up to 30 · 100 MB each", m: 2 },
        { t: "rows", title: "Merge order · 2", items: [{ label: "1. contract.pdf", value: "8 pages" }, { label: "2. attachment.pdf", value: "4 pages" }], m: 3 },
        { t: "buttons", items: ["Merge PDF"], m: 4 },
      ],
      notes: [
        { title: "Task tabs", body: "Choose Merge PDF. Files added here do not carry over if you switch tabs, so finish merging first." },
        { title: "Choose PDF files", body: "Add two or more PDFs to merge. Your files open on this device only and are never uploaded." },
        { title: "Merge order", body: "Drag the files or use the up and down buttons to set the reading order. The merged page count (12 pages here) is shown alongside." },
        { title: "Merge PDF", body: "Download the merged file, open it and check that the pages are in the order you set." },
      ],
    },
  },

  "pdf-tools/split": {
    ko: {
      caption: "PDF 한 개를 추가하고 나누는 방식과 범위를 정합니다.",
      parts: [
        { t: "tabs", items: ["PDF 합치기", "PDF 나누기", "PDF 회전", "페이지 삭제"], active: 1, m: 1 },
        { t: "tabs", label: "나누는 방식", items: ["한 페이지씩", "범위로 나누기"], active: 1, m: 2 },
        { t: "field", label: "페이지 범위", value: "10-12", hint: "예: 1-3, 4-7, 8, 9-12", m: 3 },
        { t: "buttons", items: ["PDF 나누기"], m: 4 },
      ],
      notes: [
        { title: "PDF 나누기 탭", body: "PDF 나누기 탭에서 원본 PDF 한 개를 추가하세요. 300페이지까지 다룹니다." },
        { title: "나누는 방식", body: "모든 페이지를 한 장씩 따로 저장하려면 한 페이지씩, 원하는 부분만 가져오려면 범위로 나누기를 고르세요." },
        { title: "페이지 범위", body: "쉼표로 구분한 범위 하나가 결과 파일 하나가 됩니다. 10-12처럼 쓰면 그 세 페이지만 담긴 PDF가 나옵니다." },
        { title: "PDF 나누기", body: "결과가 1개면 PDF로, 2개 이상이면 ZIP 파일 하나로 내려받습니다." },
      ],
    },
    en: {
      caption: "Add one PDF, then choose how and where to split it.",
      parts: [
        { t: "tabs", items: ["Merge PDF", "Split PDF", "Rotate PDF", "Delete Pages"], active: 1, m: 1 },
        { t: "tabs", label: "Split mode", items: ["Split every page", "Split by ranges"], active: 1, m: 2 },
        { t: "field", label: "Page ranges", value: "10-12", hint: "e.g. 1-3, 4-7, 8, 9-12", m: 3 },
        { t: "buttons", items: ["Split PDF"], m: 4 },
      ],
      notes: [
        { title: "Split PDF tab", body: "Add one source PDF in the Split PDF tab. Files of up to 300 pages are supported." },
        { title: "Split mode", body: "Choose every page to get one file per page, or ranges to keep only the parts you need." },
        { title: "Page ranges", body: "Each comma separated range becomes one output file. Entering 10-12 gives a PDF with just those three pages." },
        { title: "Split PDF", body: "One result downloads as a PDF. Two or more download together as one ZIP." },
      ],
    },
  },

  "pdf-tools/rotate": {
    ko: {
      caption: "방향을 바꿀 페이지만 골라 돌린 뒤 새 PDF로 저장합니다.",
      parts: [
        { t: "tabs", items: ["PDF 합치기", "PDF 나누기", "PDF 회전", "페이지 삭제"], active: 2, m: 1 },
        { t: "pages", items: [{ label: "1" }, { label: "2", state: "turn" }, { label: "3" }, { label: "4", state: "turn" }], m: 2 },
        { t: "buttons", items: ["왼쪽 90°", "180°", "오른쪽 90°"], primary: 2, m: 3 },
        { t: "buttons", items: ["회전된 PDF 저장"], m: 4 },
      ],
      notes: [
        { title: "PDF 회전 탭", body: "PDF 회전 탭에서 PDF 한 개를 추가하면 페이지 썸네일이 나타납니다." },
        { title: "페이지 선택", body: "썸네일을 눌러 돌릴 페이지를 고르세요. 1-3, 5처럼 범위로 고를 수도 있고, 아무것도 고르지 않으면 전체에 적용됩니다." },
        { title: "회전 방향", body: "왼쪽 90°, 오른쪽 90°, 180° 중 고르면 썸네일에 바로 반영됩니다. 원상 복구 버튼으로 되돌릴 수 있습니다." },
        { title: "회전된 PDF 저장", body: "새 PDF를 내려받아 돌린 페이지와 그대로 둔 페이지를 모두 확인하세요." },
      ],
    },
    en: {
      caption: "Pick just the pages that need turning, rotate them and save a new PDF.",
      parts: [
        { t: "tabs", items: ["Merge PDF", "Split PDF", "Rotate PDF", "Delete Pages"], active: 2, m: 1 },
        { t: "pages", items: [{ label: "1" }, { label: "2", state: "turn" }, { label: "3" }, { label: "4", state: "turn" }], m: 2 },
        { t: "buttons", items: ["Left 90°", "180°", "Right 90°"], primary: 2, m: 3 },
        { t: "buttons", items: ["Save rotated PDF"], m: 4 },
      ],
      notes: [
        { title: "Rotate PDF tab", body: "Add one PDF in the Rotate PDF tab and the page thumbnails appear." },
        { title: "Select pages", body: "Click thumbnails to choose the pages to turn, or select a range such as 1-3, 5. With nothing selected, the rotation applies to every page." },
        { title: "Direction", body: "Choose left 90°, right 90° or 180° and the thumbnails update at once. The reset buttons undo the change." },
        { title: "Save rotated PDF", body: "Download the new PDF and check both the pages you turned and the ones you left alone." },
      ],
    },
  },

  "pdf-tools/page-delete": {
    ko: {
      caption: "뺄 페이지를 고르고 남는 페이지 수를 확인한 뒤 저장합니다.",
      parts: [
        { t: "tabs", items: ["PDF 합치기", "PDF 나누기", "PDF 회전", "페이지 삭제"], active: 3, m: 1 },
        { t: "pages", items: [{ label: "1" }, { label: "2", state: "off" }, { label: "3" }, { label: "4" }, { label: "5", state: "off" }], m: 2 },
        { t: "rows", items: [{ label: "뺄 페이지", value: "2" }, { label: "남는 페이지", value: "8", tone: "ok" }], m: 3 },
        { t: "buttons", items: ["선택 페이지 삭제"], m: 4 },
      ],
      notes: [
        { title: "페이지 삭제 탭", body: "페이지 삭제 탭에서 원본 PDF 한 개를 추가하세요. 10페이지 PDF라면 썸네일 10개가 나타납니다." },
        { title: "삭제할 페이지 선택", body: "썸네일을 눌러 뺄 페이지를 표시합니다. 2, 5-7처럼 범위로 고르거나 선택 반전도 쓸 수 있습니다." },
        { title: "남는 페이지", body: "뺄 페이지와 남는 페이지 수를 확인하세요. 잘못 골랐다면 실행 취소로 직전 선택으로 돌아갑니다. 최소 1페이지는 남아야 실행됩니다." },
        { title: "선택 페이지 삭제", body: "고른 페이지를 뺀 새 PDF를 만듭니다. 원본 파일은 바뀌지 않으니, 내려받은 PDF에 필요한 페이지가 모두 있는지 확인하세요." },
      ],
    },
    en: {
      caption: "Mark the pages to remove, check what remains, then save.",
      parts: [
        { t: "tabs", items: ["Merge PDF", "Split PDF", "Rotate PDF", "Delete Pages"], active: 3, m: 1 },
        { t: "pages", items: [{ label: "1" }, { label: "2", state: "off" }, { label: "3" }, { label: "4" }, { label: "5", state: "off" }], m: 2 },
        { t: "rows", items: [{ label: "Marked for deletion", value: "2" }, { label: "Pages remaining", value: "8", tone: "ok" }], m: 3 },
        { t: "buttons", items: ["Delete selected pages"], m: 4 },
      ],
      notes: [
        { title: "Delete Pages tab", body: "Add the original PDF in the Delete Pages tab. A 10-page PDF shows 10 thumbnails." },
        { title: "Select pages to delete", body: "Click thumbnails to mark pages, select a range such as 2, 5-7, or invert the selection." },
        { title: "Pages remaining", body: "Check how many pages are marked and how many remain. Undo steps back to your previous selection. At least one page has to stay." },
        { title: "Delete selected pages", body: "This builds a new PDF without the marked pages and leaves the original file unchanged. Check that the download still has every page you need." },
      ],
    },
  },

  "image-optimizer": {
    ko: {
      caption: "사진을 추가하고 저장 형식과 품질을 고른 뒤 용량 줄이기를 누르면 원본과 결과 용량이 나란히 나옵니다.",
      parts: [
        { t: "drop", title: "사진을 여기에 놓으세요", hint: "또는 파일 선택 · PNG · JPG · WebP", m: 1 },
        { t: "tabs", label: "저장 형식", items: ["WebP", "JPG", "PNG"], m: 2 },
        { t: "slider", label: "품질", value: "80", pct: 80, m: 3 },
        { t: "rows", items: [{ label: "hero.png · 원본", value: "1.84 MB" }, { label: "결과 · WebP", value: "214 KB" }, { label: "절감", value: "1.63 MB · 88.6%", tone: "ok" }], m: 4 },
      ],
      notes: [
        { title: "사진 추가", body: "PNG·JPG·WebP 파일을 끌어다 놓거나 고르세요. 한 번에 30장까지 넣을 수 있고, 고른 사진은 이 기기 안에서만 처리됩니다." },
        { title: "저장 형식", body: "웹이나 제출용 사진은 WebP나 JPG로 저장할 때 보통 가장 가볍습니다. 로고처럼 투명 배경이 필요하면 WebP나 PNG를 고르세요. JPG는 투명한 곳을 흰색으로 채웁니다." },
        { title: "품질", body: "숫자를 낮출수록 용량이 줄고, 너무 낮추면 경계가 뭉개집니다. 기본값 80에서 시작해 결과를 보고 조절하세요. PNG에는 품질 설정이 없습니다." },
        { title: "용량 비교와 다운로드", body: "용량 줄이기를 누르면 원본과 결과 용량, 줄어든 양이 나옵니다. 픽셀 크기는 그대로입니다. 한 장씩 받거나 두 장 이상이면 ZIP으로 한 번에 받으세요." },
      ],
    },
    en: {
      caption: "Add images, pick a format and quality, then select Compress images to see the original and new sizes side by side.",
      parts: [
        { t: "drop", title: "Drop images here", hint: "or choose files · PNG · JPG · WebP", m: 1 },
        { t: "tabs", label: "Output format", items: ["WebP", "JPG", "PNG"], m: 2 },
        { t: "slider", label: "Quality", value: "80", pct: 80, m: 3 },
        { t: "rows", items: [{ label: "hero.png · Original", value: "1.84 MB" }, { label: "Compressed · WebP", value: "214 KB" }, { label: "Saved", value: "1.63 MB · 88.6%", tone: "ok" }], m: 4 },
      ],
      notes: [
        { title: "Add images", body: "Drop or choose PNG, JPG or WebP files, up to 30 at a time. Your images are processed on this device only." },
        { title: "Output format", body: "WebP or JPG is usually lightest for photos on the web or for a submission form. Pick WebP or PNG when you need a transparent background, because JPG fills transparent areas with white." },
        { title: "Quality", body: "Lower numbers make smaller files, and going too low softens edges. Start at the default of 80 and adjust after checking the result. PNG has no quality setting." },
        { title: "Compare and download", body: "Select Compress images to see the original size, the new size and the saving. Pixel dimensions do not change. Download one file, or everything as a ZIP once two or more are done." },
      ],
    },
  },

  "image-resizer-cropper": {
    ko: {
      caption: "사진을 추가하고 자르기를 고른 뒤 비율과 결과 크기를 정하면, 사진 자르기를 눌러 새 파일을 받습니다.",
      parts: [
        { t: "tabs", label: "편집 모드", items: ["크기 조절", "자르기"], active: 1, m: 1 },
        { t: "chips", label: "비율", items: ["자유", "1:1", "4:3", "16:9"], active: [1], m: 2 },
        { t: "fields", items: [{ label: "결과 가로 (px)", value: "1080" }, { label: "결과 세로 (px)", value: "1080" }], m: 3 },
        { t: "buttons", items: ["사진 자르기"], m: 4 },
      ],
      notes: [
        { title: "편집 모드", body: "사진을 추가한 뒤, 사진 전체를 남긴 채 픽셀 크기만 바꾸려면 크기 조절, 일부를 잘라 비율을 맞추려면 자르기를 고르세요. 고른 사진은 이 기기 안에서만 처리됩니다." },
        { title: "비율", body: "1:1이나 16:9 같은 비율을 고르면 미리보기의 선택 영역이 그 비율로 고정됩니다. 영역은 끌어서 옮기고 모서리를 끌어 크기를 바꿉니다. 4032 × 3024 사진에서 1:1을 고르면 3024 × 3024 영역이 잡힙니다." },
        { title: "결과 크기", body: "제출처가 요구하는 픽셀 값을 입력하세요. 결과 비율 잠금이 켜져 있으면 가로 1080만 넣어도 세로가 1080으로 맞춰집니다. 원본보다 크게 만들면 흐릿해질 수 있다는 경고가 나옵니다." },
        { title: "결과 확인과 다운로드", body: "사진 자르기를 누르면 결과 픽셀 크기와 파일 용량이 나옵니다. 확인한 뒤 내려받으세요. 저장 형식과 품질도 같은 화면에서 고릅니다." },
      ],
    },
    en: {
      caption: "Add an image, choose Crop, set the ratio and output size, then select Crop image to get the new file.",
      parts: [
        { t: "tabs", label: "Editing mode", items: ["Resize", "Crop"], active: 1, m: 1 },
        { t: "chips", label: "Ratio", items: ["Free", "1:1", "4:3", "16:9"], active: [1], m: 2 },
        { t: "fields", items: [{ label: "Output width (px)", value: "1080" }, { label: "Output height (px)", value: "1080" }], m: 3 },
        { t: "buttons", items: ["Crop image"], m: 4 },
      ],
      notes: [
        { title: "Editing mode", body: "After adding an image, choose Resize to change the pixel dimensions while keeping the whole image, or Crop to cut an area to a set ratio. Your images are processed on this device only." },
        { title: "Ratio", body: "Picking 1:1 or 16:9 locks the selection in the preview to that ratio. Drag the area to move it and its corners to resize it. On a 4032 × 3024 photo, 1:1 selects a 3024 × 3024 area." },
        { title: "Output size", body: "Enter the pixel size the destination requires. With Lock output ratio on, entering a width of 1080 sets the height to 1080. Going larger than the original shows a warning that the image may blur." },
        { title: "Check and download", body: "Select Crop image to see the output pixel dimensions and file size, then download. Output format and quality are on the same screen." },
      ],
    },
  },

  "korean-romanizer": {
    ko: {
      caption: "표기 대상을 고르고 한글을 넣으면 발음 변화를 반영한 로마자가 바로 나옵니다.",
      parts: [
        { t: "tabs", label: "표기 대상", items: ["일반", "인명", "주소"], active: 0, m: 1 },
        { t: "text", label: "한글 입력", value: "종로 신문로 왕십리", m: 2 },
        { t: "check", label: "단어 첫 글자 대문자", on: true, m: 3 },
        { t: "result", label: "로마자 표기", value: "Jongno Sinmunno Wangsimni", m: 4 },
        { t: "rows", title: "낱말별 표기", items: [{ label: "종로", value: "Jongno" }, { label: "신문로", value: "Sinmunno" }, { label: "왕십리", value: "Wangsimni" }] },
      ],
      notes: [
        { title: "표기 대상", body: "지명·낱말은 일반, 사람 이름은 인명, 주소는 주소를 고르세요. 인명은 성과 이름을 띄어 쓰고 이름 안의 발음 변화를 적지 않으며, 주소는 도·시·군·구·동 같은 행정 구역 앞에 붙임표를 넣습니다." },
        { title: "한글 입력", body: "바꿀 낱말·이름·주소를 쓰거나 붙여 넣으세요. 인명은 줄마다 이름 하나씩 넣으면 한 번에 바뀝니다. 입력한 이름과 주소는 이 기기 밖으로 나가지 않고 저장되지도 않습니다." },
        { title: "표기 옵션", body: "고유 명사는 첫 글자를 대문자로 씁니다. 중앙 Jung-ang처럼 음절 경계를 잘못 읽을 수 있는 자리에 붙임표를 넣으려면 혼동 시 붙임표를, 주소에서 시·군·읍을 빼려면 시·군·읍 생략을 켜세요." },
        { title: "로마자 표기", body: "종로[종노]·신문로[신문노]·왕십리[왕심니]처럼 바뀐 소리대로 적은 결과를 복사하세요. 낱말별 표기에서 낱말마다 따로 복사할 수도 있습니다. 인명은 붙임표 표기와 흔히 쓰는 성 표기(Kim 등)도 함께 나옵니다." },
      ],
    },
    en: {
      caption: "Choose what to convert, enter Korean text and the romanization with sound changes appears at once.",
      parts: [
        { t: "tabs", label: "What to convert", items: ["General", "Name", "Address"], active: 0, m: 1 },
        { t: "text", label: "Korean text", value: "종로 신문로 왕십리", m: 2 },
        { t: "check", label: "Capitalize first letter", on: true, m: 3 },
        { t: "result", label: "Romanization", value: "Jongno Sinmunno Wangsimni", m: 4 },
        { t: "rows", title: "Word by word", items: [{ label: "종로", value: "Jongno" }, { label: "신문로", value: "Sinmunno" }, { label: "왕십리", value: "Wangsimni" }] },
      ],
      notes: [
        { title: "What to convert", body: "Choose General for place names and words, Name for people and Address for addresses. Names put a space after the surname and do not write sound changes inside the given name; addresses get a hyphen before units such as do, si, gun, gu and dong." },
        { title: "Korean text", body: "Type or paste the word, name or address. In Name mode, put one name per line to convert several at once. The names and addresses you enter stay on this device and are not saved." },
        { title: "Options", body: "Proper nouns start with a capital letter. Turn on the hyphen option to add one where a boundary could be misread, as in Jung-ang, and in Address mode turn on Drop si, gun and eup to leave those units out." },
        { title: "Romanization", body: "Copy the result, spelled by sound: [종노], [신문노] and [왕심니] become Jongno, Sinmunno and Wangsimni. Word by word lets you copy each word separately. Name mode also shows the hyphenated form and common surname spellings such as Kim." },
      ],
    },
  },

  "image-prompt-generator": {
    ko: {
      caption: "용도를 고르고 주제를 쓰면 정해진 순서의 프롬프트가 바로 만들어지고, 아래에 수정 요청과 확인 목록이 붙습니다.",
      parts: [
        { t: "chips", label: "용도", items: ["제품 광고 사진", "포스터·행사 키비주얼", "로고 시안", "프로필 사진"], active: [0], m: 1 },
        { t: "text", label: "주제", value: "유리병에 담긴 콜드브루 커피", m: 2 },
        { t: "fields", items: [{ label: "스타일", value: "스튜디오 촬영", select: true }, { label: "구도", value: "3/4 각도", select: true }], m: 3 },
        { t: "field", label: "비율", value: "4:5 세로 (1080×1350px)", select: true },
        { t: "text", label: "넣을 문구", value: "비우면 글자 없이 만듭니다. 줄마다 한 문구.", m: 4 },
        { t: "result", label: "완성 프롬프트", value: "제품 광고 사진을 1장 만들어 주세요.", sub: "비율: 4:5 세로 (1080×1350px) · 피할 것: 실물과 다른 제품 모양이나 라벨, 워터마크", m: 5 },
      ],
      notes: [
        { title: "용도", body: "제품 광고 사진·포스터·로고 시안·프로필 사진·영상 썸네일·카드뉴스 표지·링크 공유 이미지 중에서 고르세요. 용도를 바꾸면 그 용도에 맞는 스타일 목록과 기본 구도·비율로 바뀝니다." },
        { title: "주제", body: "무엇을 그릴지 한 문장으로 쓰고, 사용처와 보는 사람을 채우면 AI가 추측할 부분이 줄어듭니다. 입력한 내용은 이 기기 밖으로 나가지 않고 저장되지도 않습니다." },
        { title: "스타일·구도·비율", body: "제품 광고 사진의 기본값은 스튜디오 촬영, 3/4 각도, 4:5 세로입니다. 스타일을 고르면 조명·배경 같은 구체적인 설명이 들어가고, 색을 HEX로 최대 3개까지 지정할 수 있습니다." },
        { title: "넣을 문구", body: "이미지에 글자가 필요하면 줄마다 한 문구씩 쓰세요. 그 문구만 철자 그대로 넣으라는 지시가 붙습니다. 비워 두면 글자·숫자·로고를 넣지 말라는 지시가 들어갑니다." },
        { title: "완성 프롬프트", body: "복사해 이미지 생성 AI에 붙여 넣으세요. 아래의 수정 요청은 첫 결과에서 배경·조명·비율만 바꿀 때, 생성 후 확인할 것은 실물·철자를 대조할 때 씁니다. 프롬프트 언어를 English로 바꿀 수도 있습니다." },
      ],
    },
    en: {
      caption: "Pick a use and write a subject to get a prompt in a fixed order, followed by follow-up edits and a checklist.",
      parts: [
        { t: "chips", label: "Use", items: ["Product ad photo", "Poster or event visual", "Logo concepts", "Profile portrait"], active: [0], m: 1 },
        { t: "text", label: "Subject", value: "a cold brew coffee in a glass bottle", m: 2 },
        { t: "fields", items: [{ label: "Style", value: "Studio shot", select: true }, { label: "Composition", value: "Three-quarter angle", select: true }], m: 3 },
        { t: "field", label: "Aspect ratio", value: "4:5 portrait (1080×1350px)", select: true },
        { t: "text", label: "Text to include", value: "Leave empty for no text. One line per phrase.", m: 4 },
        { t: "result", label: "Your prompt", value: "Create one product advertising photo.", sub: "Aspect ratio: 4:5 portrait (1080×1350px) · Avoid: changes to the product's real shape or label, watermarks", m: 5 },
      ],
      notes: [
        { title: "Use", body: "Choose from product ad photo, poster, logo concepts, profile portrait, video thumbnail, social carousel cover and link preview image. Changing the use switches the style list and the default composition and ratio." },
        { title: "Subject", body: "Describe what to draw in one sentence, then fill in where it is used and who will see it so the AI has less to guess. What you enter stays on this device and is not saved." },
        { title: "Style, composition and ratio", body: "For a product ad photo the defaults are Studio shot, Three-quarter angle and 4:5 portrait. Picking a style adds a concrete description of lighting and background, and you can set up to three HEX colors." },
        { title: "Text to include", body: "If the image needs text, write one phrase per line; the prompt says to include only that text with the exact spelling. Leave it empty and the prompt says to add no letters, numbers or logos." },
        { title: "Your prompt", body: "Copy it into an image AI. Use the follow-up edits to change only the background, lighting or ratio after the first result, and the checklist to compare the result with the real product and your text. You can also switch the prompt language." },
      ],
    },
  },

  "qr-code-generator": {
    ko: {
      caption: "링크를 넣고 인식 품질과 모양을 정한 뒤, 인식 확인 알림을 보고 내려받습니다.",
      parts: [
        { t: "field", label: "링크 (URL)", value: "https://example.com/menu", m: 1 },
        { t: "tabs", label: "인식 품질", items: ["일반", "높음", "최고"], active: 2, m: 2 },
        { t: "chips", label: "모양", items: ["사각형", "라운드", "아치형", "하트형"], active: [0], m: 3 },
        { t: "buttons", items: ["PNG 다운로드", "SVG 다운로드"], primary: 0, m: 4 },
      ],
      notes: [
        { title: "링크 (URL)", body: "QR로 열릴 주소를 붙여 넣으세요. http나 https로 시작하지 않으면 https를 붙여 만들고, 입력하는 대로 미리보기가 바뀝니다. 입력한 링크는 이 기기 밖으로 나가지 않습니다." },
        { title: "인식 품질", body: "인쇄물이 접히거나 로고가 덮일 수 있다면 높음이나 최고를 고르세요. 품질이 높을수록 점이 촘촘해집니다. 아치형·하트형은 최고로 고정됩니다." },
        { title: "모양과 색상", body: "모양, QR 색상, 배경 색상을 정합니다. 대비가 낮으면 읽히지 않을 수 있다는 경고가 나옵니다." },
        { title: "다운로드", body: "인식을 확인했다는 알림이 뜨면 화면·문서용은 PNG, 인쇄용은 SVG로 받으세요. 인쇄 전에 휴대폰으로 한 번 더 읽어 보세요." },
      ],
    },
    en: {
      caption: "Enter the link, set recognition quality and shape, then download once the verified message appears.",
      parts: [
        { t: "field", label: "Link (URL)", value: "https://example.com/menu", m: 1 },
        { t: "tabs", label: "Recognition quality", items: ["Normal", "High", "Maximum"], active: 2, m: 2 },
        { t: "chips", label: "Shape", items: ["Square", "Rounded", "Arch", "Heart"], active: [0], m: 3 },
        { t: "buttons", items: ["Download PNG", "Download SVG"], primary: 0, m: 4 },
      ],
      notes: [
        { title: "Link (URL)", body: "Paste the address the code should open. If it does not start with http or https, https is added, and the preview updates as you type. The link you enter stays on this device." },
        { title: "Recognition quality", body: "Choose High or Maximum if the print may get folded or covered by a logo. Higher quality packs the dots more densely. Arch and heart are fixed to Maximum." },
        { title: "Shape and colors", body: "Set the shape, QR color and background color. A warning appears if the contrast may be too low to scan." },
        { title: "Download", body: "Once the verified message appears, use PNG for screens and documents and SVG for print. Scan the code with a phone before printing." },
      ],
    },
  },

  "qr-code-reader": {
    ko: {
      caption: "이미지나 카메라로 QR을 읽고, 주소를 확인한 뒤 열거나 복사합니다.",
      parts: [
        { t: "tabs", items: ["붙여넣기", "이미지 파일", "카메라"], active: 1, m: 1 },
        { t: "drop", title: "이미지를 여기로 끌어다 놓거나 파일을 선택하세요.", hint: "PNG · JPG · WebP", m: 2 },
        { t: "rows", items: [{ label: "읽은 주소", value: "https://example.com/event" }, { label: "도메인", value: "example.com" }], m: 3 },
        { t: "buttons", items: ["링크 열기", "주소 복사", "다시 읽기"], primary: 0, m: 4 },
      ],
      notes: [
        { title: "읽는 방법", body: "캡처한 QR은 붙여넣기, 저장하거나 받은 이미지는 이미지 파일, 눈앞의 코드는 카메라 탭을 쓰세요. 카메라 화면은 이 기기에서만 읽고 저장하지 않습니다." },
        { title: "이미지 넣기", body: "파일을 끌어다 놓거나 고르면 바로 읽습니다. 고른 이미지는 이 기기 안에서만 읽고 어디에도 올라가지 않습니다." },
        { title: "판독 결과", body: "QR에 담긴 주소나 원문 텍스트가 나옵니다. 주소라면 도메인을 따로 보여주니 열기 전에 확인하세요. 링크는 자동으로 열리지 않습니다." },
        { title: "복사하거나 열기", body: "주소를 확인한 뒤 링크 열기로 새 탭에서 열거나 복사하세요. 다른 이미지는 다시 읽기를 누르고 이어서 읽습니다." },
      ],
    },
    en: {
      caption: "Read a QR code from an image or camera, check the address, then open or copy it.",
      parts: [
        { t: "tabs", items: ["Paste", "Image file", "Camera"], active: 1, m: 1 },
        { t: "drop", title: "Drag an image here, or choose a file.", hint: "PNG · JPG · WebP", m: 2 },
        { t: "rows", items: [{ label: "Decoded address", value: "https://example.com/event" }, { label: "Domain", value: "example.com" }], m: 3 },
        { t: "buttons", items: ["Open link", "Copy address", "Scan again"], primary: 0, m: 4 },
      ],
      notes: [
        { title: "How to read", body: "Use Paste for a screenshot, Image file for an image you saved or received, and Camera for a code in front of you. The camera view is read on this device only and is not saved." },
        { title: "Add the image", body: "Drop or choose a file and decoding starts right away. Your image is read on this device only and is never uploaded." },
        { title: "Decoded result", body: "Shows the address or text stored in the code. For addresses the domain is shown separately so you can check it before opening. Links never open on their own." },
        { title: "Copy or open", body: "After checking the address, select Open link to open it in a new tab, or copy it. For the next image, select Scan again." },
      ],
    },
  },
  "resume-builder": {
    ko: {
      caption: "회사를 고르고 오른쪽 폼에 쓰면 왼쪽 A4 미리보기가 바로 바뀌고, 끝나면 PDF로 저장합니다.",
      parts: [
        { t: "fields", items: [{ label: "지원 문서", value: "새솔랩", select: true }, { label: "문서 언어", value: "한국어", select: true }], m: 1 },
        { t: "tabs", items: ["폼", "yml"], active: 0, m: 2 },
        { t: "rows", title: "지원처", items: [{ label: "지원 회사명", value: "새솔랩" }, { label: "강조색", value: "#275583" }, { label: "글꼴", value: "Pretendard" }], m: 3 },
        { t: "buttons", items: ["yml 내려받기", "PDF로 저장"], primary: 1, m: 4 },
      ],
      notes: [
        { title: "지원 문서 · 문서 언어", body: "지원하는 회사마다 문서를 하나씩 만들고(새 문서·복제), 한국어와 English 중 문서 언어를 고르세요. 공통 프로필은 모든 문서가 함께 씁니다." },
        { title: "폼 · yml", body: "폼에서 칸을 채우면 됩니다. yml 탭에서는 같은 내용을 텍스트로 고치거나 붙여 넣을 수 있습니다." },
        { title: "지원처 · 섹션 입력", body: "지원 회사명, 강조색, 글꼴을 정하고 기본 정보, 핵심 역량, 경력, 프로젝트를 접고 펼치며 채우세요. 입력하는 대로 미리보기가 바뀝니다." },
        { title: "저장", body: "미리보기를 확인한 뒤 PDF로 저장하세요. 작성한 내용은 이 브라우저에만 저장되니, 보관하거나 다른 기기에서 이어 쓰려면 yml로 내려받아 두세요." },
      ],
    },
    en: {
      caption: "Pick a company and fill in the form on the right; the A4 preview on the left updates at once, then save as PDF.",
      parts: [
        { t: "fields", items: [{ label: "Document", value: "Brightleaf Labs", select: true }, { label: "Document language", value: "English", select: true }], m: 1 },
        { t: "tabs", items: ["Form", "YAML"], active: 0, m: 2 },
        { t: "rows", title: "Target company", items: [{ label: "Company applying to", value: "Brightleaf Labs" }, { label: "Accent color", value: "#275583" }, { label: "Font", value: "Pretendard" }], m: 3 },
        { t: "buttons", items: ["Download YAML", "Save as PDF"], primary: 1, m: 4 },
      ],
      notes: [
        { title: "Document · Document language", body: "Make one document per company you apply to (New or Duplicate), and choose 한국어 or English as its language. Every document shares the same profile." },
        { title: "Form · YAML", body: "Fill in the form fields. The YAML tab lets you edit or paste the same content as text." },
        { title: "Target company · Sections", body: "Set the company, accent color and font, then fill in Basics, Core strengths, Experience and Projects, opening and closing each section. The preview updates as you type." },
        { title: "Save", body: "Check the preview, then save as PDF. Your work is saved in this browser only, so download YAML to keep it or to continue on another device." },
      ],
    },
  },

  "portfolio-builder": {
    ko: {
      caption: "슬라이드 구성을 폼으로 채우면 왼쪽 미리보기가 바로 바뀌고, 끝나면 PDF로 저장합니다.",
      parts: [
        { t: "fields", items: [{ label: "지원 문서", value: "새솔랩", select: true }, { label: "문서 언어", value: "한국어", select: true }], m: 1 },
        { t: "tabs", items: ["폼", "yml"], active: 0, m: 2 },
        { t: "rows", title: "표지", items: [{ label: "지원 회사명", value: "새솔랩" }, { label: "강조색", value: "#275583" }, { label: "글꼴", value: "Pretendard" }], m: 3 },
        { t: "buttons", items: ["yml 내려받기", "PDF로 저장"], primary: 1, m: 4 },
      ],
      notes: [
        { title: "지원 문서 · 문서 언어", body: "회사마다 포트폴리오 문서를 따로 만들고(새 문서·복제), 한국어와 English 중 문서 언어를 고르세요. 공통 프로필은 경력기술서와 함께 씁니다." },
        { title: "폼 · yml", body: "폼으로 슬라이드 내용을 채우거나, yml 탭에서 같은 내용을 텍스트로 고칩니다." },
        { title: "표지 · 슬라이드 구성", body: "표지에서 지원 회사명, 강조색, 글꼴을 정한 뒤 일하는 방식, Overview, 프로젝트, 엔딩 순으로 채우세요. 프로젝트마다 필요한 페이지만 켜고, 솔루션 페이지에는 표·이미지·다이어그램을 넣을 수 있습니다." },
        { title: "저장", body: "미리보기에서 슬라이드를 확인한 뒤 1920×1080 PDF로 저장하세요. 작성한 내용은 이 브라우저에만 저장되니, 보관하거나 다른 기기에서 이어 쓰려면 yml로 내려받아 두세요." },
      ],
    },
    en: {
      caption: "Fill in the slides with the form and the preview on the left updates at once, then save as PDF.",
      parts: [
        { t: "fields", items: [{ label: "Document", value: "Brightleaf Labs", select: true }, { label: "Document language", value: "English", select: true }], m: 1 },
        { t: "tabs", items: ["Form", "YAML"], active: 0, m: 2 },
        { t: "rows", title: "Cover", items: [{ label: "Company applying to", value: "Brightleaf Labs" }, { label: "Accent color", value: "#275583" }, { label: "Font", value: "Pretendard" }], m: 3 },
        { t: "buttons", items: ["Download YAML", "Save as PDF"], primary: 1, m: 4 },
      ],
      notes: [
        { title: "Document · Document language", body: "Make a separate portfolio document for each company (New or Duplicate), and choose 한국어 or English as its language. It shares the profile with Resume Builder." },
        { title: "Form · YAML", body: "Fill in the slide content with the form, or edit the same content as text in the YAML tab." },
        { title: "Cover · Slides", body: "On the cover, set the company, accent color and font, then fill in How I work, Overview, Projects and Closing in order. Switch on only the pages each project needs, and add tables, images or diagrams to solution pages." },
        { title: "Save", body: "Check the slides in the preview, then save a 1920×1080 PDF. Your work is saved in this browser only, so download YAML to keep it or to continue on another device." },
      ],
    },
  },
};
