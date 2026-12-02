"use client";

import Link from "next/link";
import { categoryHref, categoryOf, getTool, toolDefinition, toolNames } from "../lib/content";
import { useLang } from "../lib/i18n";

/** 작업을 시작하는 데 필요한 제목과 정의 문장.
 *  정의 문장은 레지스트리 `content.aeo.what` 의 첫 문장이며 JSON-LD description 과 출처가 같다 (AEO).
 *  짧은 카드 문구(`card`)는 허브 카드·관련 도구에서만 쓴다. */
export default function PageHead({ slug, toolAnchor = true }: { slug: string; toolAnchor?: boolean }) {
  const { lang } = useLang();
  const c = getTool(slug);
  const cat = categoryOf(c.category);
  const names = toolNames(c, lang);

  return (
    <div className="kf-pagehead" id={toolAnchor ? "tool" : undefined} tabIndex={toolAnchor ? -1 : undefined}>
      {/* eyebrow: 카테고리(허브 해당 분류로 돌아가기) · 적용 범위 */}
      <span className="ph-eyebrow">
        <Link className="ph-cat" href={categoryHref(lang, c.category)}>
          {cat.label[lang]}
        </Link>
        {c.scope && (
          <>
            <span className="ph-sep" aria-hidden="true">·</span>
            <span className="ph-scope">{c.scope[lang]}</span>
          </>
        )}
      </span>
      <h1>{names.main}</h1>
      <p className="ph-lead">{toolDefinition(c, lang, false)}</p>
      {toolAnchor && <a className="kf-support-link" href="#guide">{lang === "ko" ? "사용 가이드" : "How to use this tool"} ↓</a>}
    </div>
  );
}
