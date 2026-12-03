# 도구별 타깃 검색어 (2026-12-02 조사)

공개 도구 37종(`ready: true`, 색인 대상 28종)마다 어떤 검색어를 노릴지 정리한 문서다. 처음 조사는 35종 기준이었고, 이후 `main` 에 들어온 경력기술서 빌더·포트폴리오 빌더 2종은 같은 방법으로 자동완성만 확인해 맨 아래에 덧붙였다. 2단계 SEO 진단의 출발점이며, 아직 `content.ts` 는 고치지 않았다.

> **재검수 (2026-12-02):** 전역 스킬과 구글 한국 실제 검색 결과로 다시 검토한 판정은 [seo-keyword-review.md](seo-keyword-review.md)에 있다. 우선순위는 그 문서의 수정 순위(꼬리 검색어·이길 수 있는 곳 우선)를 따른다. 아래 표의 "승격" 표현은 SEO 효과가 아니라 광고 가드·품질 게이트 기준이다: `indexable: false` 도구도 이미 sitemap 에 있고 색인될 수 있다. 결정이 필요한 항목은 맨 아래 "결정할 사항"에 모았다.

## 조사 방법과 한계

- **수요 추정:** 검색량 수치는 없다 (Search Console 표본 부족, 유료 키워드 도구 미사용). 대신 구글(hl=ko·en)과 네이버 자동완성을 직접 조회해 추정했다.
  - 높음: 구글·네이버 모두 자동완성 10개가 채워지고 연관 검색어가 다양하다.
  - 중간: 한쪽만 채워지거나, 네이버 자동완성이 1~5개다.
  - 낮음: 자동완성이 거의 없다 (네이버 0개, 구글 0~2개).
- **경쟁 서비스:** 웹 검색으로 각 주 검색어의 결과를 확인했다. 이 검색은 미국 기준 엔진이라 **구글 한국·네이버의 실제 순위와 다를 수 있다.** 네이버 검색 결과 페이지는 이 환경에서 열 수 없었다. 따라서 "경쟁"은 순위가 아니라 "그 검색어로 함께 노출되는 서비스"로 읽는다. 네이버 자동완성에 "네이버 ○○ 계산기"가 뜨는 검색어는 네이버 자체 계산기가 검색 결과 맨 위를 차지할 가능성이 높다고 표시했다.
- **적합도:** 현재 `seo.title`·`seo.description`·h1(`name`)에 주 검색어가 들어 있는지를 본다. h1 은 레지스트리 `name` 값이다.

## 요약: 우선순위 상위 10개

검색 수요가 높고, 지금 페이지가 그 수요를 덜 받고 있는(제목 불일치·의도 공백) 도구를 앞에 뒀다.

| 순위 | 도구 | 주 검색어 (KO) | 이유 |
|---|---|---|---|
| 1 | 연봉 실수령액 계산기 | 연봉 실수령액 계산기 | 수요 최상위. "2026 연봉 실수령액표" 같은 표 의도가 강한데 지금은 계산기만 있다. 경쟁(잡플래닛·도구 모음)이 많아 연도 표기와 표 제공이 승부처 |
| 2 | PDF 도구 | PDF 합치기 | 수요 높음. title 은 맞지만 h1 이 "PDF 도구"라 주 검색어가 h1 에 없다. 경쟁 상위(Smallpdf·iLovePDF)가 업로드 방식이라 "파일이 기기 밖으로 나가지 않음"이 분명한 차별점 |
| 3 | 이미지 최적화 | 사진 용량 줄이기 | 네이버 수요는 "이미지"보다 "사진" 쪽이 압도적인데 title·h1 이 "이미지 용량 줄이기", "이미지 최적화"다. 검색 결과가 앱 위주라 웹 도구 자리가 비어 있다 |
| 4 | 연차 계산기 | 연차 계산기 | 수요 높음. "회계년도 연차 계산기", "연차 개수"까지 이미 기능으로 다룬다. `indexable: false` 지만 색인에는 영향이 없고, 승격은 광고 가드 기준이다 |
| 5 | 이미지 리사이즈·크롭 | 사진 크기 조절 | "사진 크기 조절", "사진 자르기" 모두 높음. h1 "이미지 리사이즈·크롭"은 검색어와 거리가 멀다 |
| 6 | 퇴직금 계산기 | 퇴직금 계산기 | 수요 높음. 고용노동부·네이버 계산기가 상위라 "세전 세후", "알바 퇴직금"처럼 그들이 덜 다루는 의도를 보조 검색어로 잡아야 한다 |
| 7 | 부가세 계산기 | 부가세 계산기 | 수요 높음. "부가세 계산기 10%", "1.1" 역산 의도를 이미 기능으로 갖췄다 |
| 8 | 실업급여 계산기 | 실업급여 계산기 | 수요 높음 ("2026년 실업급여 계산기"). 법령 원문 대조가 남아 있다 (돈과 관련된 주제라 정확성이 신뢰 신호) |
| 9 | 음력 양력 변환기 | 음력 양력 변환기 | 수요 높음, 이미 색인 대상. "생일", "띠" 의도를 title 에 보강하면 된다 |
| 10 | 글자 수·단어 수 카운터 | 글자수 세기 | 수요 높음. "자소서 글자수" 의도가 크고 기능도 맞다. h1 이 "글자 수·단어 수 카운터"로 띄어 쓴 형태라 검색어("글자수")와 표기가 다르다 |

그다음 후보: 프리랜서 3.3% 계산기(수요 높음), QR 코드 생성기(수요 높음, "와이파이 QR" 의도 공백), 종합소득세 계산기(5월 시즌성).

### 수요가 낮아 SEO 우선순위에서 뒤로 보낼 도구

유연근무 잔여시간 계산기, 광고 예산 페이싱 계산기, 퍼널 전환율 계산기, 슬랙 메시지 빌더(KO), Tailwind 팔레트 생성기(KO), 텍스트 확대·간격 검사기, 웹접근성 체크리스트 빌더(KO), HTML 접근성 검사기(KO). 이 도구들은 자동완성이 거의 없다. 기능은 유지하되 검색 최적화에 시간을 먼저 쓰지 않는다. 이 중 일부는 영어 검색어 쪽 수요가 더 있다(아래 개별 항목).

### 반복해서 보이는 경쟁 서비스

- **도구 모음형 (Kitfolio 와 같은 모델):** devcomma 계산기 & 툴(tools.devcomma.com), MiniWebtool(miniwebtool.com/ko), Coddy(coddy.tech/ko), 글래스월렛(glasswallet.com), 아워서포터(oursupporter.com), 더체크(thecheck.co.kr), 데모데이(demoday.co.kr/tools), 머니네스트랩(moneynestlab.com). 특히 devcomma 와 MiniWebtool 은 거의 모든 검색어에서 함께 나온다.
- **AI·소프트웨어 회사의 무료 도구 페이지:** WaveSpeed(wavespeed.ai/ko/free-tools), UPDF, WPS, Canva, Picsart. 제품 유입용 페이지다.
- **기관·포털:** 한국천문연구원(음양력), 고용노동부(퇴직금), 국세청 홈택스(세금), 카카오 개발자센터(링크 미리보기). 네이버 자체 계산기는 자동완성에서 확인된다("네이버 퇴직금 계산기", "네이버 부가세 계산기", "네이버 퍼센트 계산기" 등).
- **블로그·미디어:** 잡플래닛, 위키독스 블로그, 브런치. 연도별 정리 글로 계산기 검색어를 함께 잡는다.

## 도구 간 검색어 겹침

| 검색어 | 겹치는 도구 | 제안 |
|---|---|---|
| 근무시간 계산기 | 시간 더하기 빼기 계산기 (`근무시간 합산`) · 유연근무 잔여시간 계산기 (`근무시간 계산기`) | 재검수 결과 어느 도구에도 주지 않는다. 실제 결과는 출퇴근 시각·휴게시간으로 실근로시간을 계산하는 도구인데, 두 도구 모두 그 입력이 없다 |
| 시간 변환 / UTC 시간 변환 | 시간 단위 변환기 · KST UTC 변환기 | "UTC 시간 변환"은 KST UTC 변환기, "분 시간 변환"은 시간 단위 변환기로 나눈다 |
| 3.3 환급 | 프리랜서 3.3% 계산기 · 종합소득세 계산기 | "3.3 환급"은 종합소득세(5월 정산) 쪽, "3.3 계산기"·"3.3 역산"은 프리랜서 쪽으로 나눈다 |
| 실수령액 계산기 | 연봉 실수령액 계산기 · 프리랜서 3.3% 계산기 | "실수령액"은 연봉 쪽, 프리랜서는 "3.3 실수령액"으로 한정 |
| 웹접근성 색상 / 웹접근성 색상 검사 | 명도대비 검사기 · 색각이상 시뮬레이터 | 명도대비 검사기만 "웹접근성 색상"을 갖고, 색각이상 시뮬레이터에서는 뺀다 |
| 웹접근성 검사 | HTML 접근성 검사기 · 체크리스트 빌더 · 텍스트 확대 검사기 | "웹접근성 검사"는 HTML 접근성 검사기 하나에 둔다. 나머지는 "체크리스트", "텍스트 확대"처럼 구체 검색어만 |
| 성장률 / 연평균 성장률 | 성장률 계산기 · CAGR 계산기 | 지금처럼 나눈다 ("YoY·MoM"은 성장률, "연평균"은 CAGR) |

## 검색 의도가 기능과 어긋나는 검색어 (노리지 말 것)

- **퍼센트 계산기** (성장률 계산기): 수요는 높지만 "A의 B%", "주식 퍼센트" 같은 일반 백분율 계산 의도가 섞여 있다. 지금 도구는 증감률이라 일부만 맞는다. 일반 퍼센트 모드를 추가할지 결정 필요.
- **복리 계산기** (CAGR 계산기): 수요는 높지만 "적립식 복리", "월 복리" 같은 저축 이자 의도다. CAGR 도구는 적립 계산이 없다.
- **색맹 테스트** (색각이상 시뮬레이터): 수요는 높지만 본인 색각을 검사하려는 의도다. 시뮬레이터와 다르다.
- **전환율 계산** (퍼널 전환율 계산기): 네이버 자동완성이 "전월세 전환율 계산기"로 간다. "광고 전환율", "CVR 계산"처럼 한정해서 쓴다.
- **연봉 실수령액표** (연봉 계산기): 표를 보려는 의도다. 표를 제공하지 않으면 이 검색어로는 블로그·미디어를 이기기 어렵다. 표 추가 여부는 결정 사항.

---

## 도구별 상세

형식: 주 검색어 KO / EN · 보조 검색어 · 검색 의도 · 수요 추정(근거) · 함께 노출되는 경쟁 서비스(유형) · 현재 제목 적합도.

### 문서·이미지

**1. 글자 수·단어 수 카운터 `/character-counter`**
- 주: 글자수 세기 / character counter
- 보조: 자소서 글자수 세기, 글자수 계산기, 공백 제외 글자수, 글자수 바이트 계산
- 의도: 제출 전 글자 수 제한 확인 (자소서·나이스 생활기록부·SNS)
- 수요: 높음 (구글·네이버 모두 10개, "나이스 글자수 세기", "자소서 글자수 공백" 등)
- 경쟁: WPS(소프트웨어), AI STUDIOS·WaveSpeed·UPDF(AI 회사 무료 도구), Coddy(도구 모음), 크롬 확장, 네이버 글자수 세기(포털)
- 적합도: title "글자수 세기" 맞음. h1 "글자 수·단어 수 카운터"는 띄어 쓴 표기라 주 검색어와 다르다. "나이스" 의도는 미반영 (나이스는 바이트 기준이 달라 기능 확인 필요)

**2. PDF 도구 `/pdf-tools`**
- 주: PDF 합치기 / merge pdf
- 보조: PDF 나누기, PDF 페이지 삭제, PDF 회전, 사진 pdf 합치기
- 의도: 여러 PDF 를 하나로 (계약서·증빙 제출)
- 수요: 높음 (합치기 양쪽 10개). 나누기·페이지 삭제·회전은 중간 (네이버 2~8개)
- 경쟁: Smallpdf·iLovePDF(전문 도구, 업로드 방식), Canva, WPS, UPDF, Evernote, WaveSpeed
- 적합도: title "PDF 합치기·나누기" 맞음. h1 "PDF 도구"에 주 검색어 없음. EN title "Merge PDF Without Uploading"은 차별점과 검색어를 함께 담아 좋다. "사진 pdf 합치기"(이미지 → PDF)는 기능 밖

**3. 이미지 최적화 `/image-optimizer`**
- 주: 사진 용량 줄이기 / compress image
- 보조: 이미지 용량 줄이기, 이미지 압축, JPG 용량 줄이기, 증명사진 용량 줄이기
- 의도: 업로드 제한(KB·MB)에 맞추기
- 수요: 높음 ("사진" 네이버 10개 vs "이미지" 2개). EN 은 "compress image to 100kb/200kb/50kb"처럼 목표 용량 검색이 많다
- 경쟁: 앱스토어 앱 다수, Movavi·포토샵 안내글. 웹 도구 노출이 적다
- 적합도: title·h1 모두 "이미지"라 네이버 수요가 큰 "사진"이 빠졌다. 목표 용량(KB) 지정 기능이 없어 "○○kb로 줄이기" 의도는 못 받는다

**4. 이미지 리사이즈·크롭 `/image-resizer-cropper`**
- 주: 사진 크기 조절 / resize image
- 보조: 사진 자르기, 이미지 크기 조절, 사진 자르기 비율, 증명사진 크기 조절
- 의도: 정해진 픽셀·비율로 맞추기
- 수요: 높음 (둘 다 네이버 10개). "이미지 크기 조절"은 네이버 1개
- 경쟁: Canva·Picsart·Fotor·Photoroom(디자인 도구), 산돌캔버스, WPS, AfterShip
- 적합도: title "이미지 크기 조절·사진 자르기" 일부 맞음. h1 "이미지 리사이즈·크롭"은 외래어라 검색어와 거리가 멀다

### QR 코드

**5. QR 코드 생성기 `/qr-code-generator`**
- 주: QR코드 만들기 / qr code generator
- 보조: 큐알코드 만들기, 무료 QR코드 만들기, QR코드 생성, 청첩장 QR코드
- 의도: 링크를 QR 로 (인쇄물·청첩장·매장)
- 수요: 높음 (모든 변형 10개). "와이파이 qr코드 만들기", "네이버 qr코드" 연관이 강하다. EN 은 "no expiration", "no sign up"
- 경쟁: 네이버 QR코드(포털), Canva·Adobe Express·Picsart(디자인 도구), QR TIGER·QR Code Generator(전문, 동적 QR 유료)
- 적합도: title "QR코드 만들기" 맞음. h1 "QR 코드 생성기" 무난. 와이파이 QR 기능은 없다. EN 의 "no expiration"(정적 QR 은 만료 없음)은 사실이면 카피에 쓸 수 있는 강점

**6. QR 코드 읽기 `/qr-code-reader`**
- 주: QR코드 스캔 / scan qr code from image
- 보조: QR코드 읽기, 이미지 qr코드 스캔, 사진으로 QR코드 읽기, qr code reader online
- 의도: 휴대폰 없이 PC 에서, 또는 저장된 이미지 속 QR 을 읽기
- 수요: 중간 (KO "스캔" 10개, "읽기" 2개, "사진으로" 0개). EN 높음
- 경쟁: QR TIGER 안내글, devcomma, iplocation.io, MiniWebtool, 스캐너 앱
- 적합도: title "QR코드 읽기"는 네이버 수요가 더 큰 "스캔"을 빼고 있다

### 날짜·시간

**7. KST UTC 변환기 `/kst-utc-converter`** (indexable: false)
- 주: UTC 한국시간 / utc to kst
- 보조: UTC 한국시간 변환, KST UTC 변환, UTC 시간 변환, kst to utc
- 의도: 로그·API 시각을 한국 시간으로 읽기
- 수요: 중간 (KO 네이버 1~3개, EN "utc to kst" 10개)
- 경쟁: devcomma, FreeConvert, savvytime·worldtimebuddy(시간대 전문), 개발 블로그
- 적합도: title "KST UTC 변환기"는 검색어 어순과 다르다. 사람들은 "UTC 한국시간"으로 찾는다

**8. 슬랙 타임스탬프 변환기 `/slack-timestamp-converter`**
- 주: 타임스탬프 변환 / unix timestamp converter
- 보조: 유닉스 타임스탬프 변환, epoch 변환, slack timestamp
- 의도: 숫자 시각을 날짜로 (개발)
- 수요: KO 중간 (구글 10개, 네이버 0개), EN 높음 ("unix timestamp converter", "epoch converter"), "slack timestamp"는 중간
- 경쟁: Epoch Converter(전문, 한국어판 있음), MiniWebtool, Site24x7
- 적합도: KO title "타임스탬프 변환기" 맞음. h1·EN title 은 "Slack"을 앞세워 더 큰 "unix timestamp" 수요를 덜 받는다

**9. 시간 더하기 빼기 계산기 `/time-calculator`**
- 주: 시간 계산기 / time calculator
- 보조: 시간 더하기 계산기, 시간 빼기 계산기, 근무시간 합산, hours calculator
- 의도: 여러 시간 합계 (타임시트)
- 수요: 높음 (네이버 10개). 단 "시간 계산기" 연관이 "주휴시간", "수면시간", "세계시간" 등으로 넓다
- 경쟁: MiniWebtool, devcomma, 글래스월렛, 타임프로(앱), 엑셀 안내
- 적합도: title·h1 맞음. "근무시간 계산기"는 겹침 표 참고

**10. 시간 단위 변환기 `/time-converter`**
- 주: 분 시간 변환 / hours to days
- 보조: 시간 단위 변환기, 시간 일 환산, hours to days calculator
- 의도: 분·시간·일 환산
- 수요: 중간 (네이버 2~3개). EN "hours to days" 높음
- 경쟁: calc-site, 글래스월렛, MiniWebtool
- 적합도: 맞음

**11. 음력 양력 변환기 `/lunar-solar-converter`**
- 주: 음력 양력 변환기 / lunar to solar
- 보조: 양력 음력 변환, 음력 생일 양력 변환, 음력 변환기 띠, korean lunar calendar converter
- 의도: 음력 생일·제사 날짜를 올해 양력으로
- 수요: 높음 (모든 변형 10개, "생일", "띠", "2026" 연관)
- 경쟁: 한국천문연구원 음양력변환계산(기관), MiniWebtool, calcfyi, 위키독스, 앱
- 적합도: 맞음. "생일"은 title 에 있고 "띠"는 기능에 있으나 title·description 에는 없다

### 근무·휴가

**12. 유연근무 잔여시간 계산기 `/flex-work-calculator`**
- 주: 유연근무 계산기 / flexible working hours calculator
- 보조: 선택근무제 계산기, 남은 근무시간 계산기, 근무시간 계산기 192시간
- 의도: 이번 달 남은 근무시간
- 수요: 낮음 (구글 1개, 네이버 0개)
- 경쟁: 한국 전용 계산기는 확인되지 않음. Harvest(미국 기준 근무시간)
- 적합도: 맞음. 수요가 작아 우선순위 낮음. 경쟁이 없다는 점은 장점

**13. 연차 계산기 `/annual-leave-calculator`** (indexable: false)
- 주: 연차 계산기 / korea annual leave calculator
- 보조: 연차 개수 계산기, 회계년도 연차 계산기, 1년 미만 연차, 연차수당 계산
- 의도: 내 연차가 몇 개인지, 퇴사 때 정산
- 수요: 높음 (모든 변형 10개)
- 경쟁: 사람인 연차계산기(채용 포털), 비즈폼, devcomma, 네이버 연차계산기(포털), 앱
- 적합도: 맞음

### 급여·세금

**14. 연봉 실수령액 계산기 `/salary-calculator`**
- 주: 연봉 실수령액 계산기 / korea salary calculator
- 보조: 2026 연봉 실수령액, 월급 실수령액 계산기, 세후 연봉 계산기, 연봉 실수령액표
- 의도: 세후 월급 확인 (이직·연봉협상)
- 수요: 매우 높음 (모든 변형 10개, 연도 붙은 검색이 상위)
- 경쟁: 잡플래닛(미디어, 실수령액표), 머니네스트랩·아워서포터(도구 모음), 비즈폼, 개인 블로그 다수
- 적합도: KO title "연봉 실수령액 계산기 2026" 맞음. EN h1 "Salary Net Pay Calculator"는 EN title "Korea Salary Calculator"와 다르다. EN 은 "eps korea salary calculator"(외국인 근로자) 같은 틈새 수요가 있다

**15. 퇴직금 계산기 `/severance-pay-calculator`**
- 주: 퇴직금 계산기 / korea severance pay calculator
- 보조: 퇴직금 계산 방법, 예상 퇴직금, 알바 퇴직금 계산기, 퇴직금 계산기 세후 세전
- 의도: 받을 퇴직금 확인
- 수요: 높음
- 경쟁: 고용노동부 퇴직금 계산기(기관), 네이버(포털), MiniWebtool, 데모데이, 앱
- 적합도: 맞음. 결과가 세전이라 "세후" 의도는 못 받는다 (퇴직소득세 계산 미지원)

**16. 프리랜서 3.3% 계산기 `/freelancer-tax-calculator`** (indexable: false)
- 주: 프리랜서 3.3% 계산기 / korea freelancer tax calculator
- 보조: 3.3 계산기, 3.3 역산, 8.8% 계산기, 강연료 세금
- 의도: 원천징수 후 실수령액, 또는 실수령액에서 지급액 역산
- 수요: 높음 (네이버 "프리랜서 3.3" 10개, "프리랜서 3.3% 계산기" 연관). EN 낮음
- 경쟁: 아워서포터·데모데이·글래스월렛·더체크·calcnara·k-calc(도구 모음), 삼쩜삼(세무 서비스), 블로그
- 적합도: 맞음

**17. 종합소득세 계산기 `/income-tax-calculator`** (indexable: false)
- 주: 종합소득세 계산기 / korea income tax calculator
- 보조: 3.3 환급 계산, 종합소득세 환급 계산, 단순경비율 계산기
- 의도: 5월 신고 전 환급·추가 납부 예상
- 수요: 높음, 5월 집중 ("종합소득세 환급" 10개). "종합소득세 계산기"는 네이버 3개
- 경쟁: 삼쩜삼(세무 서비스, 강함), 데모데이, 홈택스 모의계산(기관), 토스
- 적합도: 맞음. 5월 시즌 전에 경비율 원문 대조를 끝내 정확성을 확인한다

**18. 부가세 계산기 `/vat-calculator`** (indexable: false)
- 주: 부가세 계산기 / korea vat calculator
- 보조: 부가세 계산기 10%, 부가세 역산, 부가세 포함 금액 계산, 간이과세자 부가세 계산
- 의도: 공급가액·합계 상호 계산
- 수요: 높음 ("1.1", "10%" 연관)
- 경쟁: 네이버 부가세 계산기(포털), 머니네스트랩, 볼타, 앱, 엑셀 안내
- 적합도: 맞음. EN "korea vat calculator" 연관은 관광객 환급 의도가 섞여 있다

**19. 실업급여 계산기 `/unemployment-benefit-calculator`** (indexable: false)
- 주: 실업급여 계산기 / korea unemployment benefit calculator
- 보조: 2026년 실업급여 계산기, 실업급여 기간, 실업급여 상한액, 실업급여 조건
- 의도: 받을 금액·기간 확인
- 수요: 높음 (모든 변형 10개, "2027년" 연관도 이미 등장)
- 경쟁: 고용24(기관), 아워서포터·데모데이·글래스월렛·파인드세무사(도구 모음·세무), 잡플래닛·비즈폼, 블로그 다수
- 적합도: 맞음. 법령 원문 대조가 남았다. 연도 갱신(2027) 준비 필요

### 광고·성과

**20. 광고 지표 계산기 `/ad-metrics-calculator`**
- 주: ROAS 계산기 / roas calculator
- 보조: ROAS 계산 방법, CPA 계산, CPM 계산기, 손익분기 ROAS
- 의도: 광고 성과 계산
- 수요: KO 중간 (구글 3~10개, 네이버 0~2개), EN 높음
- 경쟁: MiniWebtool, Symbolab, Stape, devcomma, 더체크, 아워서포터
- 적합도: title "ROAS 계산기"는 맞지만 h1 이 "광고 지표 계산기"다

**21. 광고 예산 페이싱 계산기 `/ad-budget-pacing-calculator`**
- 주: 광고비 소진율 계산 / budget pacing calculator
- 보조: 광고 일예산 계산기, budget pacing formula
- 의도: 예산이 기간 대비 너무 빨리·느리게 쓰이는지
- 수요: 낮음 (KO 0개). EN "budget pacing"은 10개 (formula·calculator 연관)
- 경쟁: 한국어 전용 계산기 없음. 구글 DV360 문서, 아이보스
- 적합도: 맞음. EN 쪽이 더 유망

**22. 퍼널 전환율 계산기 `/funnel-conversion-calculator`**
- 주: 전환율 계산기 / conversion rate calculator
- 보조: 퍼널 전환율, 목표 전환 역산, marketing funnel calculator
- 의도: 단계별 전환·이탈
- 수요: KO 낮음~중간 (네이버 0~2개, 전월세 의도 혼재), EN 높음
- 경쟁: MiniWebtool, devcomma, PayPro Global
- 적합도: 맞음. KO 는 "광고 전환율 계산기"처럼 한정 필요

**23. 성장률 계산기 `/growth-rate-calculator`**
- 주: 증감률 계산기 / percentage change calculator
- 보조: 증감률 계산 공식, 전년 대비 증감률, YoY 계산기, 성장률 계산기
- 의도: 두 값의 변화율
- 수요: 중간 (KO "증감률 계산" 네이버 4개, "성장률 계산기" 2개), EN 높음
- 경쟁: Coddy, Canva, 더체크, devcomma, 해피킷(앱)
- 적합도: title "증감률·성장률 계산기" 맞음. h1 "성장률 계산기"는 KO 수요가 더 큰 "증감률"이 빠졌다. EN title "Percentage Change Calculator" 맞음

**24. CAGR 계산기 `/cagr-calculator`**
- 주: CAGR 계산기 / cagr calculator
- 보조: 연평균 성장률 계산, 연평균 증가율, compound growth calculator
- 의도: 여러 해 평균 성장률
- 수요: KO 중간 ("연평균 성장률" 구글 10개, 네이버 2개; "CAGR 계산기" 낮음), EN 높음
- 경쟁: Canva, MiniWebtool, devcomma, Coddy, 아르카랩스(투자)
- 적합도: 맞음. "복리 계산기"는 의도 불일치 표 참고

### 코드·웹 제작

**25. JSON 포매터 `/json-formatter`**
- 주: JSON 정렬 / json formatter
- 보조: JSON 뷰어, JSON 유효성 검사, json validator
- 의도: 붙여넣은 JSON 보기 좋게
- 수요: KO 낮음~중간 (구글 10개, 네이버 0~1개), EN 매우 높음 (거대 경쟁)
- 경쟁: JSONLint·JSON Editor Online(전문), MiniWebtool, devcomma, Coddy, 크롬 확장
- 적합도: 맞음. EN 은 경쟁이 너무 커서 상위 노출 기대가 낮다

**26. 슬랙 메시지 빌더 `/slack-message-builder`** (indexable: false)
- 주: 슬랙 웹훅 메시지 / slack block kit builder
- 보조: 슬랙 블록킷, slack message builder, slack webhook message
- 의도: Block Kit JSON 만들기
- 수요: KO 낮음, EN 높음 ("slack block kit builder" 10개)
- 경쟁: Slack 공식 Block Kit Builder(공식, 강함), Trailhead 문서
- 적합도: 맞음. 공식 빌더 대비 "curl·Node·Python 코드까지 생성"이 차별점

**27. CSS 단위 변환기 `/css-unit-converter`**
- 주: px rem 변환 / px to rem
- 보조: rem px 계산, rem to px, em to px
- 의도: 디자인 px 값을 rem 으로
- 수요: KO 중간 (구글만, 네이버 0개, 사람들이 영어로 검색), EN 높음
- 경쟁: MiniWebtool, devcomma, BrowserStack·Katalon(전문 회사 무료 도구), Elementor
- 적합도: title "px rem 변환기" 맞음. h1 "CSS 단위 변환기"에 주 검색어 없음

**28. 그라디언트 생성기 `/css-gradient`**
- 주: CSS 그라데이션 / css gradient generator
- 보조: 그라데이션 만들기, 그라데이션 코드, linear gradient
- 의도: 배경 그라데이션 CSS 코드
- 수요: KO 중간 ("그라데이션" 구글 10개, "그라디언트 생성기" 0개), EN 높음
- 경쟁: MiniWebtool, Miro, Coddy, Elementor, W3Schools
- 적합도: title 은 "그라데이션"인데 h1 은 "그라디언트"다. 검색은 "그라데이션"이 압도적

**29. Tailwind 팔레트 생성기 `/tailwind-palette-generator`**
- 주: (KO 수요 없음) / tailwind color generator
- 보조: tailwind palette generator, tailwind color palette generator, tailwind v4 palette generator
- 의도: HEX 하나로 50~950 단계
- 수요: KO 낮음, EN 높음 ("oklch", "v4" 연관)
- 경쟁: MagicPattern, TestMu, UI Colors, npm 패키지·CLI
- 적합도: EN title 맞음. v4·OKLCH 출력 지원 여부가 EN 경쟁의 관건

**30. OG 미리보기 테스트 `/open-graph-preview`**
- 주: 카카오톡 링크 미리보기 / open graph preview
- 보조: OG 이미지 확인, og image checker, 오픈그래프 미리보기
- 의도: 공유 카드가 어떻게 보이는지
- 수요: KO 낮음 (카카오톡 미리보기는 "끄는 법" 같은 사용자 의도가 섞임), EN 높음
- 경쟁: 카카오 개발자센터 URL 메타정보 관리(공식), uxpilot, OG Inspector·OG Previewer(확장)
- 적합도: 맞음. 카카오는 공식 도구(캐시 초기화 포함)가 있어 KO 경쟁이 어렵다

### 웹 접근성

**31. HTML 접근성 검사기 `/html-accessibility-checker`**
- 주: 웹접근성 검사 / html accessibility checker
- 보조: 웹접근성 검사 도구, html accessibility validator, alt 속성 검사
- 의도: 마크업 접근성 오류 찾기
- 수요: KO 낮음 (네이버 2개), EN 높음
- 경쟁: WAVE(전문), Chrome DevTools·Lighthouse, accessiBe(유료 솔루션)
- 적합도: 맞음. EN 은 "paste HTML"(붙여넣기 검사) 같은 차별점으로 좁혀야 한다

**32. 명도대비 검사기 `/color-contrast-checker`**
- 주: 명도대비 검사 / color contrast checker
- 보조: 색상 대비 검사, WCAG 대비 비율, contrast checker wcag
- 의도: 색 조합 기준 통과 여부
- 수요: KO 낮음~중간 ("명도대비" 구글 10개, 네이버 3개), EN 매우 높음
- 경쟁: WebAIM Contrast Checker(전문, 강함), Adobe, Chrome DevTools, Figma 플러그인
- 적합도: 맞음. "미달 시 통과 색 제안"이 차별점

**33. 색각이상 시뮬레이터 `/color-blindness-simulator`**
- 주: 색각이상 시뮬레이터 / color blindness simulator
- 보조: 색약 시뮬레이터, colorblind simulator image, color blindness simulator upload image
- 의도: 디자인 시안을 색각 조건별로 보기
- 수요: KO 낮음 (0개), EN 높음 ("upload image" 연관)
- 경쟁: Sim Daltonism(앱), Michigan State University 시뮬레이터(교육), W3Schools, JLU-CP
- 적합도: 맞음. KO 수요가 작다. "색맹 테스트"는 의도 불일치

**34. 텍스트 확대·간격 검사기 `/text-scaling-checker`**
- 주: (KO 수요 없음) / text spacing bookmarklet
- 보조: wcag reflow test, WCAG 1.4.12 text spacing
- 의도: 확대·간격 기준 테스트
- 수요: 낮음 (KO 0개, EN 중간: "text spacing bookmarklet" 10개)
- 경쟁: 북마클릿·크롬 확장(Text Spacing Editor, WCAG Mini Check), W3C 문서
- 적합도: EN 은 북마클릿 대안("코드를 붙여넣어 비교")으로 설명하는 편이 검색 의도와 맞다

**35. 웹접근성 체크리스트 빌더 `/accessibility-checklist`**
- 주: 웹접근성 체크리스트 / wcag 2.2 checklist
- 보조: KWCAG 2.2 검사항목, wcag 2.2 aa checklist, wcag checklist excel
- 의도: 점검표 확보
- 수요: KO 낮음, EN 높음 ("pdf", "excel" 연관: 내려받을 수 있는 형식 의도)
- 경쟁: W3C WAI 문서, 국내는 과기정통부·NIA 지침 원문
- 적합도: 맞음. EN "excel", "pdf" 의도는 내보내기 기능 여부에 달렸다

---

### 추가: 경력기술서·포트폴리오 빌더 (2026-12-02 `main` 반영분, 둘 다 indexable: false)

**경력기술서 빌더 `/resume-builder`**
- 주: 경력기술서 양식 / resume builder
- 보조: 경력기술서 작성, 경력기술서 작성 예시, 경력기술서 템플릿, resume builder free no sign up
- 의도: 회사별로 고칠 수 있는 경력기술서 양식을 얻어 PDF 로 제출
- 수요: 중간~높음 (KO 구글 9~10개, 네이버 5~6개: "사람인 경력기술서 양식", "양식 다운로드", "워드"), EN 매우 높음 ("ai", "no sign up" 연관)
- 경쟁: 검색 결과 확인은 하지 않았다. 자동완성상 채용 포털(사람인) 양식이 강하다
- 적합도: title·h1 "경력기술서 빌더"에 수요가 큰 "양식"·"작성"이 없다. EN "no sign up" 의도는 가입 없는 Kitfolio 와 맞는다

**포트폴리오 빌더 `/portfolio-builder`**
- 주: 포트폴리오 만들기 / portfolio maker
- 보조: 포트폴리오 PDF, 포트폴리오 템플릿, portfolio template pdf
- 의도: 프로젝트 케이스를 PDF 포트폴리오로
- 수요: 중간 (KO 구글 9~10개, 네이버 1~3개), EN 높음 ("free pdf" 연관)
- 경쟁: 검색 결과 확인은 하지 않았다
- 적합도: title·h1 "포트폴리오 빌더"에 "만들기"가 없다

## 결정할 사항

1. **h1(`name`)을 주 검색어에 맞출지.** 지금 h1 이 검색어와 다른 도구: 경력기술서 빌더, 포트폴리오 빌더, PDF 도구, 이미지 최적화, 이미지 리사이즈·크롭, 광고 지표 계산기, 성장률 계산기, CSS 단위 변환기, 그라디언트 생성기, 글자 수·단어 수 카운터, (EN) Salary Net Pay Calculator. h1 은 허브 카드·관련 도구 이름도 바꾸므로 브랜드 표기와 함께 정해야 한다.
2. **"사진"과 "이미지" 중 어느 쪽을 주 검색어로 둘지** (이미지 최적화·리사이즈). 네이버 수요는 "사진"이 훨씬 크다.
3. **색인 승격 순서** (재검수: 승격은 SEO 가 아니라 광고 가드 기준이다). 게이트 통과 상태로 대기 중인 연차·부가세·프리랜서 3.3%와, 원문 대조가 남은 실업급여·종합소득세. 종합소득세는 5월 시즌 전에 끝내야 의미가 있다.
4. **"근무시간 계산기"를 어느 도구에 줄지** (시간 더하기 빼기 vs 유연근무).
5. **기능 공백을 메울지** (검색 수요는 확인됨, 범위 결정 필요):
   - 이미지: 목표 용량(KB) 지정 압축
   - QR: 와이파이 QR 생성
   - 연봉: 연봉별 실수령액표
   - 성장률: 일반 퍼센트 계산 모드
   - 퇴직금: 세후(퇴직소득세) 계산
6. **영어 페이지 전략.** 범용 도구(JSON, PDF, QR, 명도대비)는 영어권 거대 경쟁이 있어 상위 노출 기대가 낮다. 반대로 한국 특화 도구의 영어 검색("korea salary calculator", "eps korea salary calculator", "korea severance pay calculator")은 경쟁이 적다. 영어 쪽은 한국 특화 도구에 집중할지.
7. **수요 낮은 도구의 처리.** 유연근무·광고 페이싱·텍스트 확대 등은 SEO 작업을 미루는 데 동의하는지.
