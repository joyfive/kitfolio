# GTM 컨테이너 · GA4 설정 (2026-12-20)

GA4 로딩을 사이트 코드에서 GTM 으로 옮겼다. 이 문서는 GTM 과 GA4 화면에서 손으로 만들 값의 목록이다.
이벤트 이름·파라미터는 코드(`trackEvent()` 호출부)를 전수 확인해 적었다. 새 이벤트나 파라미터를 코드에 넣으면 이 표와 GTM 을 같이 고친다.

## 코드 쪽 (이미 반영)

```text
trackEvent(name, params)
  -> window.dataLayer.push({ event: name, ...params })
  -> GTM 커스텀 이벤트 트리거 CE - {name}
  -> GTM GA4 이벤트 태그 GA4 - {name}
  -> GA4 G-BW26VT6W47

페이지뷰: GTM Initialization -> Google 태그(G-BW26VT6W47) -> page_view
```

- `app/layout.tsx`: `<GoogleAnalytics>` 를 지우고 `<GoogleTagManager gtmId={NEXT_PUBLIC_GTM_ID}>` 만 둔다. 환경변수가 없으면 아무것도 로드하지 않는다(빌드는 통과).
- `app/lib/analytics.ts`: `gtag` 직접 호출을 없애고 항상 `dataLayer.push` 한다.
- **Vercel 환경변수 `NEXT_PUBLIC_GTM_ID` 가 없으면 운영에서 GA4 수집이 멈춘다.** 배포 전에 Production · Preview 에 넣는다. `NEXT_PUBLIC_` 값은 빌드 때 박히므로 넣은 뒤 재배포해야 한다.

## GTM 변수

상수: `CONST - GA4 Measurement ID` = `G-BW26VT6W47`

내장 변수: Page URL · Page Path · Page Hostname · Referrer · Event

데이터 영역 변수(`DLV - {이름}`, 데이터 영역 변수 이름 = 파라미터 이름):

| 파라미터 | 쓰는 이벤트 |
|---|---|
| `slug` | 전부 |
| `locale` | 프롬프트 이벤트 전부 · `tool_view` |
| `tab` | `prompt_tab_select` · 슬랙 메시지 빌더 `tool_run` · `tool_result` |
| `command` | `skill_command_copy_*` |
| `stage` | 웹접근성 체크리스트 `tool_error` |
| `error_type` | `*_copy_error` · `tool_error` |
| `mode` | 사진 크기 조절 `tool_run` · `tool_result` · `tool_error` · `tool_download` |
| `action` | 슬랙 메시지 빌더 `tool_result` |
| `file_count` | 사진 용량 `tool_input` · `tool_run` · `tool_download` |
| `input_format` · `input_formats` | 사진 도구 `tool_input` · `tool_run` · `tool_error` |
| `output_format` | 사진 도구 `tool_run` · `tool_result` · `tool_download` |
| `quality` | 사진 용량 `tool_run` |
| `file_size_bucket` · `total_input_size_bucket` · `total_output_size_bucket` | 사진 도구 |
| `success_count` · `error_count` | 사진 용량 `tool_result` |
| `download_type` | `tool_download` |
| `ratio` | 사진 크기 조절 `tool_run` |
| `input_width` · `input_height` · `output_width` · `output_height` | 사진 크기 조절 |
| `has_saved_project` | 웹접근성 체크리스트 `tool_view` |
| `standard` · `target_level` · `environment` · `organization` | 웹접근성 체크리스트 (선택지 값만, 자유 입력 아님) |
| `item_count` · `issue_count` | 웹접근성 체크리스트 `tool_run` · `tool_download` |

처음 게시할 때 필수는 `slug` · `locale` · `tab` · `command` · `stage` · `error_type` 이다. 나머지 도구 파라미터는 기존 GA4 보고서에서 보던 값을 이어 보려면 같은 이름으로 연결한다.

## GTM 트리거 (맞춤 이벤트, 이름 정확히 일치, 모든 맞춤 이벤트)

프롬프트: `prompt_copy_click` · `prompt_copy_success` · `prompt_copy_error` · `prompt_expand` · `prompt_tab_select` · `skill_command_copy_click` · `skill_command_copy_success` · `skill_command_copy_error`

도구: `tool_view` · `tool_input` · `tool_run` · `tool_result` · `tool_error` · `tool_download`

이름은 `CE - {event_name}`. 페이지 조건은 걸지 않는다.

## GTM 태그

1. `GA4 - Google 태그`: Google 태그, 태그 ID `{{CONST - GA4 Measurement ID}}`, 트리거 Initialization - All Pages
2. `GA4 - {event_name}`: GA4 이벤트, 측정 ID `{{CONST - GA4 Measurement ID}}`, 이벤트 이름 = dataLayer 이벤트 이름, 트리거 `CE - {event_name}`

프롬프트 이벤트 매개변수:

| 태그 | 매개변수 |
|---|---|
| `prompt_copy_click` · `prompt_copy_success` · `prompt_expand` | slug · locale |
| `prompt_copy_error` | slug · locale · error_type |
| `prompt_tab_select` | slug · locale · tab |
| `skill_command_copy_click` · `skill_command_copy_success` | slug · locale · command |
| `skill_command_copy_error` | slug · locale · command · error_type |

`prompt_expand` 는 접힌 상태에서 "프롬프트 전문 보기"를 눌러 펼칠 때만 보낸다. 접을 때, 복사 실패로 자동으로 펼쳐질 때는 보내지 않는다.

## GA4

- 향상된 측정: 페이지 조회수 · 스크롤 · 이탈 클릭 켬. 파일 다운로드는 켜도 되지만 도구 결과 다운로드 지표는 `tool_download` 기준.
- 맞춤 측정기준(이벤트 범위): `slug` · `locale` · `tab` · `command`. GTM 게시 전에 등록한다.
- 주요 이벤트: `prompt_copy_success` · `tool_download`.

## 검수

1. GTM Preview 로 `/prompts/website-seo-audit?utm_source=instagram&utm_medium=dm&utm_campaign=doit_ailo_025&utm_content=seo_audit_prompt` 접속
2. `GA4 - Google 태그` 가 Initialization 에서 한 번만 실행되는지, DebugView `page_view` 가 한 번인지
3. 전문 보기 → `prompt_expand` / 복사 → `prompt_copy_click` 다음 `prompt_copy_success`, `slug` · `locale`
4. 스킬 탭 → `prompt_tab_select` `tab=skill` / 명령어 복사 → `skill_command_copy_*` `command`
5. 사진 용량 줄이기 페이지에서 `tool_view` 가 기존 이름·파라미터로 들어오는지
6. 다른 페이지로 클라이언트 이동 후 `page_view` 중복·누락 (GTM Google 태그의 기록 변경 기반 페이지뷰가 처리한다. 수동 `page_view` push 는 넣지 않았다)
7. 모바일 폭 · 인스타 인앱 브라우저 복사
8. GTM 게시 → 운영 배포 → GA4 실시간 보고서
