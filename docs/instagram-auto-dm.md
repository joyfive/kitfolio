# 인스타그램 게시물별 자동 DM

[자동 DM 관리 리스트](https://app.notion.com/p/43727ded44cc81b2b1fac1273ed652d2)에서 설정하고 [DM 발송내역 리스트](https://app.notion.com/p/43727ded44cc81f294c5ca0a4b0935a3)에서 결과를 확인한다.

- 게시물마다 `유형`을 `게시물`로 지정하고 `게시 계정`, `게시물 링크`, `첫 DM`, `성공 DM`, `링크 버튼`, `성공 링크`를 입력한다. 게시물 링크의 추적 쿼리와 URL 끝 슬래시는 비교에서 제외한다.
- 첫 시험은 `테스트 댓글 계정`에 사용자 이름을 쉼표로 구분해 입력한다. `활성`을 체크하면 해당 게시물의 새 댓글을 키워드 없이 처리한다. 테스트 계정 칸을 비우면 해당 게시물의 모든 댓글이 대상이 된다.
- `공통 설정` 행 한 개에서 확인 버튼 문구와 미팔로우 안내를 바꾼다. 기본값은 **팔로우 확인**, **팔로우 확인이 되지 않았어요.**다.
- 발송내역은 댓글 작성자·게시물 조합당 한 행이며 규칙과 연결된다. 상태를 통해 팔로우 확인 대기, 미팔로우, 조회 오류, 성공 링크 버튼 발송을 확인한다. 전송이 불확실한 상태에서는 DM 수신함을 확인한다.

## 연결

1. Vercel 프로젝트에 **Private Blob** 저장소를 연결한다. Kitfolio 함수가 조건부 저장으로 중복 발송을 방지한다. 운영자가 이 저장소를 수정할 필요는 없다. [Vercel 조건부 쓰기](https://vercel.com/docs/vercel-blob#conditional-writes)
2. Notion 연결에 두 DB를 모두 추가한다. 설정 DB 읽기와 발송내역 DB 읽기·생성·수정 권한이 필요하다. 위 두 링크의 DB ID와 환경 변수의 데이터 소스 ID를 구분한다. [Notion 데이터 소스 권한](https://developers.notion.com/reference/query-a-data-source)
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
| `INSTAGRAM_DM_ACCESS_TOKEN` | 위 계정과 권한이 연결된 토큰 |
| `INSTAGRAM_DM_GRAPH_VERSION` | 앱에서 확인한 버전. 예를 들어 `v27.0` |
| `INSTAGRAM_DM_LOGIN` | 생략 시 `unified`. 별도 Instagram Login 연결 시 `instagram` |

별도 Instagram Login 방식은 `graph.instagram.com`용 Instagram 사용자 토큰과 `instagram_business_basic`, `instagram_business_manage_comments`, `instagram_business_manage_messages`를 사용한다.

## 첫 실계정 시험

1. [호범님 첫 자동 DM 테스트](https://app.notion.com/p/43727ded44cc81d39d80cf8b591ed77e)에 대상 게시물 링크와 성공 링크를 넣는다. `@herlines.en`, `@marginnotes.en` 중 한 계정만 팔로우한 상태로 준비한다. 서버 연결과 콜백 검증이 끝난 후 행을 켜고 두 계정으로 대상 게시물에 새 댓글을 남긴다.
2. 모바일 Instagram에서 첫 DM의 **팔로우 확인** 버튼을 확인한다. 미팔로우 계정은 메시지 요청함에서도 찾아본다. Meta 비공개 답장 가이드는 텍스트를 예시로 보여주므로 첫 DM의 Quick Reply 표시와 요청함 동작은 실제 연결 앱에서 확인해야 한다. [비공개 답장](https://developers.facebook.com/documentation/instagram-platform/private-replies) · [Quick Reply](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api/quick-replies)
3. 미팔로우 계정에서는 공통 문구와 재확인 버튼, 팔로우 계정에서는 성공 DM의 웹 링크 버튼을 확인한다. 미팔로우 계정에서 팔로우한 뒤 재확인한다. 서버는 사용자 응답 뒤에 `is_user_follow_business`를 조회한다. [프로필 조회와 동의](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api/user-profile)
4. 두 발송내역이 해당 노션 규칙과 연결되고 재전송 이벤트가 중복 DM을 만들지 않는지 확인한다.

현재 서버 코드는 단일 연결 계정을 대상으로 웹훅 요청 안에서 동기 처리한다. 댓글 본문과 작성자 이름은 노션에 보내지 않는다. 작성자 식별자와 재확인 토큰을 담은 Blob은 비공개로 유지한다. 저장된 세션을 삭제하면 같은 사람의 후속 댓글이 새 세션을 만들 수 있으므로, 전체 댓글로 활성화하기 전에 보관 정책을 정한다. Notion 쓰기가 지연 또는 실패해도 발송 결과가 불확실한 DM을 자동 재전송하지 않는다. 발송내역이 중간 상태에 남으면 Vercel 로그와 DM 수신함을 함께 확인한다.
