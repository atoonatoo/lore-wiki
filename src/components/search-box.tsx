"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { WikiMeta } from "@/lib/title";
import { editPath, wikiPath } from "@/lib/title";

export function SearchBox() {
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<WikiMeta[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setLoading(true);
      void fetch(`/api/docs?q=${encodeURIComponent(trimmed)}`, { cache: "no-store" })
        .then(async (response) => {
          if (!response.ok) throw new Error("search failed");
          return (await response.json()) as { documents?: WikiMeta[] };
        })
        .then((data) => {
          if (cancelled) return;
          setResults((data.documents ?? []).slice(0, 8));
          setOpen(true);
        })
        .catch(() => {
          if (cancelled) return;
          setResults([]);
          setOpen(true);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 160);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  function go(title: string) {
    const next = title.trim();
    if (!next) return;
    setOpen(false);
    setQuery("");
    router.push(wikiPath(next));
  }

  function create(title: string) {
    const next = title.trim();
    if (!next) return;
    setOpen(false);
    setQuery("");
    router.push(editPath(next));
  }

  const trimmed = query.trim();
  const showList = open && trimmed.length > 0;

  return (
    <div ref={rootRef} className="relative">
      <label htmlFor="wiki-search" className="sr-only">
        문서 제목 검색
      </label>
      <input
        id="wiki-search"
        type="search"
        value={query}
        placeholder="문서 제목 검색"
        autoComplete="off"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        onChange={(event) => {
          setQuery(event.target.value);
          if (!event.target.value.trim()) {
            setResults([]);
            setOpen(false);
          }
        }}
        onFocus={() => {
          if (query.trim()) setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            go(query);
          } else if (event.key === "Escape") {
            setOpen(false);
          }
        }}
        className="h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/30"
      />
      {showList ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-40 mt-1 max-h-80 w-full overflow-auto rounded-md border border-line bg-surface py-1 shadow-lg"
        >
          {loading && results.length === 0 ? (
            <li className="px-3 py-2 text-sm text-muted">검색 중…</li>
          ) : null}
          {results.map((document) => (
            <li key={document.title} role="option" aria-selected={false}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => go(document.title)}
                className="block w-full px-3 py-2 text-left text-sm hover:bg-accent/10"
              >
                <Highlight text={document.title} query={trimmed} />
              </button>
            </li>
          ))}
          {results.length === 0 && !loading ? (
            <li className="px-3 py-2 text-sm text-muted">
              해당하는 문서가 없습니다. Enter로 이동합니다.{" "}
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => create(trimmed)}
                className="font-medium text-link hover:underline"
              >
                문서 만들기
              </button>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark className="bg-accent/25 text-inherit">{text.slice(index, index + query.length)}</mark>
      {text.slice(index + query.length)}
    </>
  );
}
