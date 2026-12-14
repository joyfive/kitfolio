import Link from "next/link";
import { getTool, localizedHref, toolNames, type Lang } from "../lib/content";
import { formatDate } from "../lib/blog";
import { getAllPromptsMeta, getPrompt, oldestUiVerifiedAt, promptLabel } from "../lib/prompts";
import SourceChips from "./SourceChips";
import PrimaryPrompt from "./PrimaryPrompt";
import styles from "./SeoAuditTabs.module.css";
import SeoAuditTabs from "./SeoAuditTabs";
import { PromptCard } from "./PromptList";
import PromptCopyButtons from "./PromptCopyButtons";

/** 업무 프롬프트 상세. 블로그 아티클과 같은 읽기 레이아웃 + 게재일 + 코드 블록 복사 버튼. */
export default function PromptArticle({ slug, lang }: { slug: string; lang: Lang }) {
  const post = getPrompt(slug, lang);
  if (!post) return null;
  const { meta, html, primaryPrompt, uiPaths } = post;
  const l = promptLabel(lang);
  const verified = oldestUiVerifiedAt(uiPaths);
  const services = [...new Set(uiPaths.map((u) => u.service))].join(", ");

  const related = meta.relatedTools
    .map((s) => {
      try {
        return getTool(s);
      } catch {
        return null;
      }
    })
    .filter((t): t is NonNullable<typeof t> => t !== null);

  const more = getAllPromptsMeta(lang).filter((item) => item.slug !== slug && !item.draft).slice(0, 3);
  const listHref = localizedHref(lang, "/prompts");
  const bodyId = `prompt-body-${slug}`;

  const seoAudit = slug === "website-seo-audit" && lang === "ko";
  const byline = (
    <div className="kf-article-meta">
      <span>
        {l.published} <time dateTime={meta.date}>{formatDate(meta.date, lang)}</time>
      </span>
      {meta.updated && meta.updated !== meta.date && (
        <span className="kf-article-updated">
          {" · "}
          {l.updated} <time dateTime={meta.updated}>{formatDate(meta.updated, lang)}</time>
        </span>
      )}
      <span className="kf-article-author">{meta.author}</span>
    </div>
  );

  return (
    <article className={`kf-article kf-prompt-article${seoAudit ? " " + styles.article : ""}`}>
      <nav className="kf-article-back">
        <Link href={listHref}>← {l.back}</Link>
      </nav>

      <header className="kf-article-head">
        {!seoAudit && byline}
        <h1>{meta.title}</h1>
        {meta.description && <p className="kf-article-lead">{meta.description}</p>}
      </header>

      {primaryPrompt !== null && (seoAudit
        ? <SeoAuditTabs text={primaryPrompt} />
        : <PrimaryPrompt text={primaryPrompt} lang={lang} />)}

      <div id={bodyId} className="kf-article-body" dangerouslySetInnerHTML={{ __html: html }} />
      {seoAudit && byline}
      {meta.sources.length > 0 && <SourceChips sources={meta.sources} />}
      <PromptCopyButtons targetId={bodyId} copyLabel={l.copy} />

      {verified && (
        <p className="kf-prompt-uinote">{l.uiVerified(formatDate(verified, lang), services)}</p>
      )}

      {related.length > 0 && (
        <section className="kf-article-related">
          <h2>{l.related}</h2>
          <div className="kf-article-related-grid">
            {related.map((t) => (
              <Link key={t.slug} className="kf-article-tool" href={localizedHref(lang, "/" + t.slug)}>
                <span className={"tool-ico " + (t.icoClass || "")}>{t.ico}</span>
                <div className="kf-article-tool-name">
                  <b>{toolNames(t, lang).main}</b>
                  <span lang={toolNames(t, lang).subLang}>{toolNames(t, lang).sub}</span>
                  <p>{t.content[lang].card}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
      <Link href={listHref} className="btn btn-ghost kf-prompt-list-link">{l.all}</Link>

      {more.length > 0 && (
        <section className="kf-article-related">
          <h2>{l.more}</h2>
          <div className="kf-blog-grid kf-prompt-grid">
            {more.map((item) => <PromptCard key={item.slug} post={item} lang={lang} heading="h3" />)}
          </div>
        </section>
      )}
    </article>
  );
}
