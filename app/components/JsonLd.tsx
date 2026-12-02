/** 구조화 데이터(JSON-LD) 주입. 서버 컴포넌트에서 사용.
 *  문구에 `</script>` 가 들어가도 스크립트가 끊기지 않도록 `<` 를 이스케이프한다 (JSON 값은 같다). */
export default function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
