# SEO 전수 검사 프롬프트 유입 측정

022 댓글 답장에는 [기본 탭 링크](https://kitfolio.app/prompts/website-seo-audit?utm_source=instagram&utm_medium=social&utm_campaign=doit_ailo_022&utm_content=comment_dm)를 사용한다. 다음 게시물에서는 캠페인 이름의 번호를 바꾼다. 스킬만 공유할 때는 [스킬 탭](https://kitfolio.app/prompts/website-seo-audit?tab=skill)을 사용한다.

같은 기간의 인스타그램 댓글과 GA4 유입을 비교한다. GA4에서는 캠페인과 방문 페이지 경로로 세션을 좁힌다. 탭을 바꾸면 페이지뷰가 늘 수 있으므로 세션마다 한 번씩 센다.

- 댓글 유입률 추정치 = 댓글 답장 링크로 시작한 세션 수 ÷ ‘프롬프트’ 키워드 댓글 수. 공유와 반복 방문, 측정 차단의 영향을 받는다. 개인별 전환을 뜻하지 않는다.
- 복사율 = 해당 세션 중 prompt_copy_success가 발생한 세션 비율. prompt_copy_click은 시도 횟수로 따로 확인한다.
- 스킬 전환은 prompt_tab_select의 tab이 skill인 경우만 센다. 직접 진입은 제외한다. skill_command_copy_click과 skill_command_copy_success는 명령어 복사에만 해당한다.
- 복사 후 재방문은 GA4 탐색에서 prompt_copy_success 이후 다른 세션에 같은 경로를 다시 본 사용자를 확인한다. 재방문 세션에는 캠페인 필터를 적용하지 않는다.

이벤트의 slug는 website-seo-audit이다. GA4에서 매개변수별 보고가 필요하면 slug, tab, command를 이벤트 범위 맞춤 측정기준으로 등록한다. 댓글 계정명과 검수할 사이트 주소는 수집하지 않는다.
