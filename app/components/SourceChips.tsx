import type { SourceLink } from "../lib/content";

export default function SourceChips({ sources }: { sources: readonly SourceLink[] }) {
  return (
    <ul className="kf-support-sources">
      {sources.map(({ label, url }) => (
        <li key={url}>
          <a href={url} target="_blank" rel="noopener noreferrer">
            {label}
            <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12"><path d="M4 2h6v6M10 2 3 9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
