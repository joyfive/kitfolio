import Link from "next/link";
import { localizedHref, type Lang } from "../lib/content";
import { formatDate } from "../lib/blog";
import { getAllPromptsMeta, promptLabel, type PromptMeta } from "../lib/prompts";

/** Browse prompts by the task and its expected result. */
export default function PromptList({ lang }: { lang: Lang }) {
  const prompts = getAllPromptsMeta(lang);
  const l = promptLabel(lang);

  return (
    <div className="kf-blog">
      <header className="kf-blog-head">
        <h1>{l.title}</h1>
        <p>{l.tagline}</p>
      </header>

      {prompts.length === 0 ? (
        <p className="kf-blog-empty">{l.empty}</p>
      ) : (
        <div className="kf-blog-grid kf-prompt-grid">
          {prompts.map((p) => (
            <PromptCard key={p.slug} post={p} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}

export function PromptCard({ post: p, lang, heading: Heading = "h2" }: { post: PromptMeta; lang: Lang; heading?: "h2" | "h3" }) {
  const l = promptLabel(lang);
  const href = localizedHref(lang, `/prompts/${p.slug}`);
  return (
    <Link className="kf-blog-card" href={href}>
      <div className="kf-blog-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${href}/opengraph-image`} alt="" width={1200} height={630} loading="lazy" />
      </div>
      <div className="kf-blog-cardbody">
        <Heading>{p.title}</Heading>
        <p>{p.description}</p>
        <time className="kf-blog-date" dateTime={p.date}>
          {l.published} {formatDate(p.date, lang)}
        </time>
        {p.tags.length > 0 && (
          <span className="kf-blog-tags">
            {p.tags.map((t) => (
              <span className="kf-blog-tag" key={t}>
                {t}
              </span>
            ))}
          </span>
        )}
      </div>
    </Link>
  );
}
