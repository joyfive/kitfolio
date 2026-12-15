# 인스타그램 게시물별 자동 DM

[자동 DM 관리 리스트](https://app.notion.com/p/43727ded44cc81b2b1fac1273ed652d2)에서 설정하고 [DM 발송내역 리스트](https://app.notion.com/p/43727ded44cc81f294c5ca0a4b0935a3)에서 결과를 확인한다.

- 게시물마다 `유형`을 `게시물`로 지정하고 선택형 `게시 계정`, `게시물 링크`, `첫 DM`, `성공 DM`, `링크 버튼`, `성공 링크`를 입력한다. 게시물 링크의 추적 쿼리와 URL 끝 슬래시는 비교에서 제외한다.
- `활성`을 체크하면 해당 게시물의 새 댓글을 작성자·키워드 조건 없이 처리한다.
- `공통 설정` 행 한 개에서 확인 버튼 문구와 미팔로우 안내를 바꾼다. 기본값은 **팔로우 확인**, **팔로우 확인이 되지 않았어요.**다.
- 발송내역은 댓글 작성자·게시물 조합당 한 행이며 규칙과 연결된다. 상태를 통해 팔로우 확인 대기, 미팔로우, 조회 오류, 성공 링크 버튼 발송을 확인한다. 전송이 불확실한 상태에서는 DM 수신함을 확인한다.

## 연결

1. Vercel 프로젝트에 **Private Blob** 저장소를 연결한다. Kitfolio 함수가 조건부 저장으로 중복 발송을 방지한다. 운영자가 이 저장소를 수정할 필요는 없다. [Vercel 조건부 쓰기](https://vercel.com/docs/vercel-blob#conditional-writes)
2. Notion 연결에 두 DB를 모두 추가한다. 설정 DB 읽기와 발송내역 DB 읽기·생성·수정 권한이 필요하다. 계정 선택지 동기화에 쓰는 연결에는 설정 DB 수정 권한도 부여한다. 위 두 링크의 DB ID와 환경 변수의 데이터 소스 ID를 구분한다. [Notion 데이터 소스 권한](https://developers.notion.com/reference/query-a-data-source)
3. 기존 joy-creator 발행과 동일한 **Instagram API with Unified Login**을 기본으로 쓴다. Meta 대시보드와 Facebook Login for Business 구성에서 `instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`를 확인하고, 해당 권한을 포함하는 시스템 사용자 토큰을 등록한다. 앱 역할 계정부터 시험하고, 외부 고객 계정 연결에는 해당 권한의 Advanced Access 및 Live 모드를 확인한다. [Meta 권한](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/permissions)
4. Instagram Webhooks 콜백을 `https://<Kitfolio 도메인>/api/webhooks/meta`로 설정한다. `comments`, `messages`, `messaging_postbacks`를 구독하고 테스트 계정의 구독을 연결한다. Kitfolio는 웹훅 서명을 검증하고 게시 계정 ID와 게시물 ID를 읽는다. 게시물 ID에서 읽은 permalink와 노션 규칙의 게시물 주소를 비교한다. 빠른 답장 탭의 페이로드는 `messages`로 들어온다. [Meta Webhook 설정](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup) · [Webhook 필드](https://developers.facebook.com/documentation/instagram-platform/webhooks/fields)

| 서버 환경 변수 | 값 |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Vercel Private Blob 읽기·쓰기 토큰 |
| `INSTAGRAM_DM_NOTION_TOKEN` | 두 DB에 연결된 Notion 통합 토큰 |
| `INSTAGRAM_DM_NOTION_RULES_ID` | `43727ded-44cc-819e-8f05-000bdce24ba6` |
| `INSTAGRAM_DM_NOTION_HISTORY_ID` | `43727ded-44cc-81af-aedd-000b4a2775f1` |
| `INSTAGRAM_DM_APP_SECRET` | Meta 앱 App Secret |
| `INSTAGRAM_DM_VERIFY_TOKEN` | 직접 만든 검증 토큰. Meta의 콜백 설정과 동일한 값 |
| `INSTAGRAM_DM_ACCOUNT_ID` | 테스트 Instagram 프로페셔널 계정 Graph ID |
| `INSTAGRAM_DM_ACCOUNT_HANDLE` | `hobeomnim` |
| `INSTAGRAM_DM_ACCESS_TOKEN` | 토큰 하나로 운영하는 경우의 Meta 토큰 |
| `INSTAGRAM_DM_ACCESS_TOKEN_ENVS` | 계정별로 토큰을 발급한 경우 운영 환경 변수 **이름**의 쉼표 구분 목록 |
| `INSTAGRAM_DM_GRAPH_VERSION` | 앱에서 확인한 버전. 예를 들어 `v27.0` |
| `INSTAGRAM_DM_LOGIN` | 생략 시 `unified`. 별도 Instagram Login 연결 시 `instagram` |

Unified Login에서 Kitfolio는 등록된 토큰별로 `GET /me/assigned_instagram_accounts`를 조회한다. 웹훅의 계정 ID를 조회 결과와 맞추고 그 계정 핸들에 해당하는 노션 규칙을 찾는다. 하나의 공통 콜백을 쓰고 발신 계정마다 Meta의 `/{account_id}/subscribed_apps` 구독을 설정한다. 여러 토큰이 같은 계정을 반환하면 환경 변수 목록에서 먼저 적은 토큰을 사용한다. [Meta 계정 조회](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started#instagram-account-ids)

Meta의 자동 DM 전용 로그인 구성 `Kitfolio Instagram DM`은 Instagram 계정 자산에 `instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`를 요청한다. 발행 워크플로에는 별도의 게시 권한 토큰을 사용한다. 전용 구성의 시스템 사용자 토큰은 60일 만료 옵션으로 발급한다. 토큰을 갱신할 때는 해당 Vercel Production 변수의 값을 교체하고 운영 배포를 다시 실행한다.

Meta 앱 수준의 콜백과 이벤트 필드 구독을 설정한 뒤 계정 행의 `Webhook 구독` 상태를 확인한다. 앱이 미게시 상태이거나 댓글 필드에 Advanced Access가 없으면 실제 댓글 수신 완료로 간주하지 않는다. [Meta Webhook 제공 조건](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup#requirements)

Meta에서 계정을 연결하거나 해제한 뒤, 동일한 Meta·Notion 환경 변수를 불러온 작업 환경에서 `npm run instagram-dm:sync-accounts`를 실행한다. 이 명령은 Meta 할당 계정에서 노션의 선택 옵션을 갱신한다. 연결이 해제된 계정을 노션 규칙이 사용 중이면 기존 값을 보존하고 명령이 중단된다. 기존 토큰에 새 계정이 할당되면 Kitfolio는 계정 목록을 최대 1분 동안 캐시한 뒤 다시 읽는다. 새 토큰을 환경 변수에 추가한 경우 Vercel 재배포가 필요하다.

별도 Instagram Login 방식은 단일 계정의 `INSTAGRAM_DM_ACCOUNT_ID`, `INSTAGRAM_DM_ACCOUNT_HANDLE`, `INSTAGRAM_DM_ACCESS_TOKEN`을 사용한다. 토큰은 `graph.instagram.com`용이고 `instagram_business_basic`, `instagram_business_manage_comments`, `instagram_business_manage_messages` 권한을 확인한다.

## 첫 실계정 시험

1. [호범님 첫 자동 DM 테스트](https://app.notion.com/p/43727ded44cc81d39d80cf8b591ed77e)에 대상 게시물 링크와 성공 링크를 넣는다. `@herlines.en`, `@marginnotes.en` 중 한 계정만 팔로우한 상태로 준비한다. 서버 연결과 콜백 검증이 끝난 후 행을 켜고 두 계정으로 대상 게시물에 새 댓글을 남긴다.
2. 모바일 Instagram에서 첫 DM의 **팔로우 확인** 버튼을 확인한다. 미팔로우 계정은 메시지 요청함에서도 찾아본다. Meta 비공개 답장 가이드는 텍스트를 예시로 보여주므로 첫 DM의 Quick Reply 표시와 요청함 동작은 실제 연결 앱에서 확인해야 한다. [비공개 답장](https://developers.facebook.com/documentation/instagram-platform/private-replies) · [Quick Reply](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api/quick-replies)
3. 미팔로우 계정에서는 공통 문구와 재확인 버튼, 팔로우 계정에서는 성공 DM의 웹 링크 버튼을 확인한다. 미팔로우 계정에서 팔로우한 뒤 재확인한다. 서버는 사용자 응답 뒤에 `is_user_follow_business`를 조회한다. [프로필 조회와 동의](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api/user-profile)
4. 두 발송내역이 해당 노션 규칙과 연결되고 재전송 이벤트가 중복 DM을 만들지 않는지 확인한다.

서버는 웹훅 요청 안에서 동기 처리한다. 댓글 본문과 작성자 이름은 노션에 보내지 않는다. 작성자 식별자와 재확인 토큰을 담은 Blob은 비공개로 유지한다. 저장된 세션을 삭제하면 같은 사람의 후속 댓글이 새 세션을 만들 수 있으므로, 전체 댓글로 활성화하기 전에 보관 정책을 정한다. Notion 쓰기가 지연 또는 실패해도 발송 결과가 불확실한 DM을 자동 재전송하지 않는다. 발송내역이 중간 상태에 남으면 Vercel 로그와 DM 수신함을 함께 확인한다.
