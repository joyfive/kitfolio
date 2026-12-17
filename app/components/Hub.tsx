"use client";

import { ArrowUpIcon } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { BrowsersIcon } from "@phosphor-icons/react/dist/csr/Browsers";
import { LockKeyIcon } from "@phosphor-icons/react/dist/csr/LockKey";
import { StarIcon as FavoriteIcon } from "@phosphor-icons/react/dist/csr/Star";
import { LogoMark } from "./Logo";
import ToolIcon from "./ToolIcon";
import "./Hub.css";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLang, useT, type Dict } from "../lib/i18n";
import {
  ACTIONS,
  CATEGORIES,
  HUB,
  categoryOf,
  localizedHref,
  publishedTools,
  type ActionId,
  type CategoryId,
} from "../lib/content";

// 허브 화면 UI 마이크로카피만 로컬 dict. 카피·라벨·검색 색인은 content.ts.
const DICT: Dict = {
  ko: {
    searchLabel: "도구 검색",
    searchHint: "엔터를 누르면 첫 번째 검색 결과가 열립니다.",
    reset: "검색·필터 초기화",
    emptyFavorites: "조건에 맞는 즐겨찾기가 없습니다. 도구 옆 별표로 추가할 수 있어요.",
    quick: "바로가기",
    privacy: "처리 방식",
    favorite: "즐겨찾기",
    empty: "검색 결과가 없습니다.",
    searchPlaceholder: "도구 검색 (예: PDF 합치기, 연봉)",
    allCats: "전체",
  },
  en: {
    searchLabel: "Search tools",
    searchHint: "Press Enter to open the first result.",
    reset: "Clear search and filters",
    emptyFavorites: "No matching favorites. Use the star beside a tool to save it.",
    quick: "Quick tasks",
    privacy: "How data is handled",
    favorite: "Favorite",
    empty: "No tools match your search.",
    searchPlaceholder: "Search tools, e.g. merge PDFs",
    allCats: "All",
  },
};

// 허브 분류: 1단 주제 카테고리(CATEGORIES) → 2단 작업 태그(ACTIONS).
// 상태는 쿼리스트링 ?cat=&action= 에 동기화한다 (경로 카테고리 URL 금지).
const CAT_IDS = new Set<string>(CATEGORIES.map((c) => c.id));
const ACTION_IDS = new Set<string>(ACTIONS.map((a) => a.id));

const QUICK_TASKS = [
  { slug: "pdf-tools", ko: "PDF 합치기", en: "Merge PDFs" },
  { slug: "image-optimizer", ko: "사진 용량 줄이기", en: "Compress an image" },
  { slug: "salary-calculator", ko: "연봉 실수령액 계산", en: "Estimate take-home pay" },
  { slug: "json-formatter", ko: "JSON 정리", en: "Format JSON" },
] as const;

const aboutIcons = { browser: BrowsersIcon, star: FavoriteIcon, lock: LockKeyIcon };

const FAV_KEY = "kitfolio-favs";

const SearchIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <circle cx="9" cy="9" r="6" />
    <path d="m18 18-3.6-3.6" />
  </svg>
);

const StarIcon = ({ filled }: { filled: boolean }) => (
  <svg
    viewBox="0 0 20 20"
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinejoin="round"
  >
    <path d="M10 2.5l2.3 4.7 5.2.8-3.75 3.65.9 5.15L10 14.95 5.15 17.5l.9-5.15L2.3 8.7l5.2-.8z" />
  </svg>
);

export default function Hub() {
  const { lang } = useLang();
  const t = useT(DICT);
  const hero = HUB.hero[lang];
  const about = HUB.about[lang];

  const tools = useMemo(() => publishedTools(), []);
  const search = useRef<HTMLInputElement>(null);
  const [shortcut, setShortcut] = useState("Ctrl K");
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut("⌘ K");
    function focusSearch(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && !event.isComposing) {
        event.preventDefault();
        search.current?.focus();
        search.current?.select();
      }
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<"all" | CategoryId>("all");
  const [activeAction, setActiveAction] = useState<"all" | ActionId>("all");
  const [onlyFav, setOnlyFav] = useState(false);
  const [favs, setFavs] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      setFavs(new Set(JSON.parse(localStorage.getItem(FAV_KEY) || "[]")));
    } catch {
      /* ignore */
    }
  }, []);

  // 도구 상세의 카테고리 링크(/?cat=pay-tax) 등으로 진입하면 해당 칩을 선택
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const c = q.get("cat");
    const a = q.get("action");
    const cat = c && CAT_IDS.has(c) ? c as CategoryId : "all";
    setActiveCat(cat);
    if (a && ACTION_IDS.has(a)) {
      const available = tools.some((tool) =>
        (cat === "all" || tool.category === cat) && tool.actions.includes(a as ActionId)
      );
      if (available) setActiveAction(a as ActionId);
      else syncQuery(cat, "all");
    }
  }, [tools]);

  // 가로로 넘기는 작은 화면에서도 선택한 칩과 탭을 보이게 한다.
  useEffect(() => {
    const selected = document.querySelectorAll<HTMLElement>(
      ".hub-cats .is-active, .hub-actions [aria-selected=true]"
    );
    for (const el of selected) {
      const row = el.parentElement!;
      const bounds = row.getBoundingClientRect();
      const item = el.getBoundingClientRect();
      if (item.left < bounds.left) row.scrollLeft += item.left - bounds.left;
      if (item.right > bounds.right) row.scrollLeft += item.right - bounds.right;
    }
  }, [activeCat, activeAction]);

  function syncQuery(cat: "all" | CategoryId, action: "all" | ActionId) {
    const q = new URLSearchParams(window.location.search);
    q.delete("target");
    if (cat === "all") q.delete("cat");
    else q.set("cat", cat);
    if (action === "all") q.delete("action");
    else q.set("action", action);
    const qs = q.toString();
    window.history.replaceState(null, "", window.location.pathname + (qs ? "?" + qs : ""));
  }

  function selectCat(cat: "all" | CategoryId) {
    // 카테고리를 바꾸면 2단 작업 선택은 초기화한다 (다른 카테고리에 없는 작업일 수 있음)
    setActiveCat(cat);
    setActiveAction("all");
    setOnlyFav(false);
    syncQuery(cat, "all");
  }

  function selectAction(action: "all" | ActionId) {
    setActiveAction(action);
    syncQuery(activeCat, action);
  }

  function toggleFav(id: string) {
    setFavs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify([...next]));
      } catch {
        // Keep favorites usable for this session when storage is unavailable.
      }
      return next;
    });
  }

  const visible = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/);
    // 카드 = 공개 페이지 단위 (sitemap 과 같은 목록). 순서 = 레지스트리 = 카테고리 순서
    return tools.filter((tool) => {
      const hay = [
        tool.name.en,
        tool.name.ko,
        tool.content.ko.card,
        tool.content.en.card,
        ...tool.seo.ko.keywords,
        ...tool.seo.en.keywords,
        ...tool.searchTerms.ko,
        ...tool.searchTerms.en,
        categoryOf(tool.category).label.ko,
        categoryOf(tool.category).label.en,
      ]
        .join(" ")
        .toLowerCase();
      // 단어 단위 일치: "계약서 합치기" 가 "계약서 PDF 합치기" 에도 맞도록 모든 단어가 들어 있으면 통과
      const matchQ = words.every((w) => hay.includes(w));
      const matchFav = !onlyFav || favs.has(tool.slug);
      const matchCat = activeCat === "all" || tool.category === activeCat;
      const matchAction =
        activeAction === "all" || tool.actions.includes(activeAction);
      return matchQ && matchFav && matchCat && matchAction;
    });
  }, [tools, query, onlyFav, favs, activeCat, activeAction]);

  const catChips: { key: "all" | CategoryId; label: string }[] = [
    { key: "all", label: t("allCats") },
    ...CATEGORIES.map((c) => ({ key: c.id, label: c.label[lang] })),
  ];

  // 선택한 주제에서 지원하는 작업만 탭으로 노출한다.
  const actionTabs = useMemo(() => {
    const pool = tools.filter(
      (tool) => activeCat === "all" || tool.category === activeCat,
    );
    return [
      { id: "all" as const, label: { ko: "모든 작업", en: "Any task" } },
      ...ACTIONS.filter((a) => pool.some((tool) => tool.actions.includes(a.id))),
    ];
  }, [tools, activeCat]);

  const filtered = Boolean(query.trim() || onlyFav || activeCat !== "all" || activeAction !== "all");
  const groups = filtered
    ? [{ key: "results", title: null, tools: visible }]
    : CATEGORIES.map((category) => ({
        key: category.id,
        title: category.label[lang],
        tools: visible.filter((tool) => tool.category === category.id),
      })).filter((group) => group.tools.length > 0);

  function resetFilters() {
    setQuery("");
    selectCat("all");
  }

  return (
    <>
      <a href="#catalog" className="hub-skip">{lang === "ko" ? "도구 목록으로 건너뛰기" : "Skip to tools"}</a>
      <section className="hub-hero">
        <h1>{hero.h1.pre}<span className="accent">{hero.h1.accent}</span>{hero.h1.post}</h1>
        <p>{hero.subtitle} <Link href={localizedHref(lang, "/privacy-policy")}>{t("privacy")}</Link></p>
        <label className="hub-bigsearch">
          <SearchIcon />
          <span className="sr-only">{t("searchLabel")}</span>
          <input
            ref={search}
            type="search"
            aria-keyshortcuts="Control+k Meta+k"
            aria-controls="catalog"
            aria-describedby="search-hint"
            onKeyDown={(event) => {
              if (event.key === "Enter" && query.trim() && !event.nativeEvent.isComposing) {
                document.querySelector<HTMLAnchorElement>(".hub-tool-link")?.click();
              }
            }}
            placeholder={t("searchPlaceholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd aria-hidden="true">{shortcut}</kbd>
        </label>
        <span id="search-hint" className="sr-only">{t("searchHint")}</span>
        <nav className="hub-quick" aria-label={t("quick")}>
          <span>{t("quick")}</span>
          {QUICK_TASKS.map((task) => (
            <Link key={task.slug} href={localizedHref(lang, "/" + task.slug)}>
              {task[lang]}
            </Link>
          ))}
        </nav>
      </section>

      <div className="hub-filters">
        <div className="hub-cats" role="group" aria-label={lang === "ko" ? "주제" : "Topic"}>
          {catChips.map((category) => (
            <button
              key={category.key}
              type="button"
              className={activeCat === category.key ? "is-active" : ""}
              aria-pressed={activeCat === category.key}
              onClick={() => selectCat(category.key)}
            >
              {category.label}
              {category.key === "all" && <span>{tools.length}</span>}
            </button>
          ))}
        </div>
        <div className="hub-actions" role="tablist" aria-label={lang === "ko" ? "작업" : "Task"}>
          {actionTabs.map((action, index) => (
            <button
              key={action.id}
              id={`task-${action.id}`}
              type="button"
              role="tab"
              aria-controls="catalog"
              aria-selected={activeAction === action.id}
              tabIndex={activeAction === action.id ? 0 : -1}
              onClick={() => selectAction(action.id)}
              onKeyDown={(event) => {
                const count = actionTabs.length;
                const target = {
                  ArrowLeft: (index + count - 1) % count,
                  ArrowRight: (index + 1) % count,
                  Home: 0,
                  End: count - 1,
                }[event.key];
                if (target === undefined) return;
                event.preventDefault();
                const next = actionTabs[target].id;
                selectAction(next);
                document.getElementById(`task-${next}`)?.focus();
              }}
            >
              {action.label[lang]}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={"hub-favbtn" + (onlyFav ? " is-active" : "")}
          aria-pressed={onlyFav}
          aria-label={t("header.favorites")}
          title={t("header.favorites")}
          onClick={() => setOnlyFav((value) => !value)}
        >
          <StarIcon filled={onlyFav} />
          <span>{t("header.favorites")}</span>
        </button>
      </div>

      <div id="catalog" role="tabpanel" aria-labelledby={`task-${activeAction}`} tabIndex={0}>
        <div className={filtered ? "hub-results" : "sr-only"}>
          <span className="hub-stat" role="status"><b>{visible.length}</b>{hero.stat}</span>
          {filtered && <button type="button" onClick={resetFilters}>{t("reset")}</button>}
        </div>
        {groups.map((group) => (
          <section key={group.key} className="hub-group">
            {group.title && <h2>{group.title} <span>{group.tools.length}</span></h2>}
            <div className="cat-grid">
              {group.tools.map((tool) => (
                <div key={tool.slug} className="hub-tool">
                  <Link className="hub-tool-link" href={localizedHref(lang, "/" + tool.slug)}>
                    <strong><ToolIcon slug={tool.slug} />{tool.name[lang]}</strong>
                    <p>{tool.content[lang].card}</p>
                    {filtered && activeCat === "all" && <small>{categoryOf(tool.category).label[lang]}</small>}
                  </Link>
                  <button type="button" className="hub-tool-fav" aria-pressed={favs.has(tool.slug)}
                    aria-label={`${t("favorite")}: ${tool.name[lang]}`}
                    onClick={() => toggleFav(tool.slug)}>
                    <StarIcon filled={favs.has(tool.slug)} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))}
        {visible.length === 0 && <p className="hub-empty">{t(onlyFav ? "emptyFavorites" : "empty")}</p>}
      </div>

      <section id="about" className="hub-about" aria-labelledby="hub-about-heading">
        <div className="hub-about-intro">
          <div className="hub-about-brand"><LogoMark />Kitfolio</div>
          <h2 id="hub-about-heading">
            {about.heading}<br />
            <span>{tools.length}{about.countLabel}</span>
          </h2>
          <button type="button" onClick={() => {
            search.current?.focus({ preventScroll: true });
            search.current?.scrollIntoView({ block: "center" });
            search.current?.select();
          }}>
            <ArrowUpIcon size={18} weight="bold" aria-hidden="true" />
            {about.search}
          </button>
        </div>
        <div className="hub-about-features">
          {about.sections.map((item) => {
            const Icon = aboutIcons[item.icon];
            return (
              <div key={item.icon} className="hub-feature">
                <Icon size={28} weight="duotone" aria-hidden="true" />
                <div>
                  <h3>{item.h}</h3>
                  <p>{item.p}</p>
                  {item.icon === "lock" && (
                    <>
                      <p>{about.note}</p>
                      <Link href={localizedHref(lang, "/privacy-policy")}>{about.privacy}</Link>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
