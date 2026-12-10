"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { formatSeoul } from "@/lib/format";
import { FRONT_PAGE, apiDocPath, titleIssue, wikiPath } from "@/lib/title";

type EditorProps = {
  initialTitle: string;
  originalTitle: string | null;
  initialContent: string;
  exists: boolean;
  updatedAt: string | null;
};

const TITLE_FIELD_ERRORS = new Set([
  "문서 제목을 입력해 주세요.",
  "문서 제목이 너무 깁니다.",
  "문서 제목에 사용할 수 없는 문자가 있습니다.",
  "이미 존재하는 문서입니다.",
]);

export function Editor({
  initialTitle,
  originalTitle,
  initialContent,
  exists,
  updatedAt,
}: EditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [pending, setPending] = useState<"save" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [attempted, setAttempted] = useState(false);

  useLayoutEffect(() => {
    return () => {
      setPending(null);
    };
  }, []);

  const trimmedTitle = title.normalize("NFC").trim();
  const liveIssue = trimmedTitle ? titleIssue(title) : null;
  const shownTitleError =
    titleError ?? liveIssue ?? (attempted && !trimmedTitle ? "문서 제목을 입력해 주세요." : null);
  const saveDisabled = pending !== null || !trimmedTitle || liveIssue !== null;

  const save = useCallback(async () => {
    const nextTitle = title.normalize("NFC").trim();
    const issue = titleIssue(title);
    if (issue) {
      setAttempted(true);
      setTitleError(issue);
      setError(null);
      return;
    }
    setPending("save");
    setError(null);
    setTitleError(null);
    const creating = originalTitle === null;
    try {
      const response = await fetch(creating ? "/api/docs" : apiDocPath(originalTitle), {
        method: creating ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(creating ? { title: nextTitle, content } : { content, nextTitle }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string; title?: string } | null;
      if (!response.ok) {
        const message = data?.error ?? "저장에 실패했습니다.";
        if (TITLE_FIELD_ERRORS.has(message)) setTitleError(message);
        else setError(message);
        setPending(null);
        return;
      }
      flushSync(() => setPending(null));
      router.push(wikiPath(data?.title || nextTitle));
      router.refresh();
    } catch {
      setError("저장에 실패했습니다.");
      setPending(null);
    }
  }, [content, originalTitle, router, title]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void save();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [save]);

  async function remove() {
    if (!originalTitle) return;
    if (!window.confirm(`"${originalTitle}" 문서를 삭제할까요?`)) return;
    setPending("delete");
    setError(null);
    try {
      const response = await fetch(apiDocPath(originalTitle), { method: "DELETE" });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error ?? "삭제에 실패했습니다.");
        setPending(null);
        return;
      }
      flushSync(() => setPending(null));
      router.push(wikiPath(FRONT_PAGE));
      router.refresh();
    } catch {
      setError("삭제에 실패했습니다.");
      setPending(null);
    }
  }

  const cancelHref = originalTitle
    ? wikiPath(originalTitle)
    : initialTitle.trim()
      ? wikiPath(initialTitle)
      : wikiPath(FRONT_PAGE);

  return (
    <section className="rounded-lg border border-line bg-surface px-5 py-6 sm:px-8">
      <div className="border-b-2 border-accent pb-3">
        <p className="text-sm font-medium text-accent">{exists ? "문서 편집" : "새 문서 작성"}</p>
        <label htmlFor="wiki-title" className="mt-3 block text-sm font-medium">
          문서 제목
        </label>
        <input
          id="wiki-title"
          value={title}
          placeholder="문서 제목"
          autoFocus={initialTitle.length === 0}
          autoComplete="off"
          aria-invalid={shownTitleError ? true : undefined}
          aria-describedby={shownTitleError ? "wiki-title-error" : undefined}
          onChange={(event) => {
            setTitle(event.target.value);
            setTitleError(null);
          }}
          className="mt-2 h-11 w-full rounded-md border border-line bg-canvas px-3 text-lg font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
        {shownTitleError ? (
          <p id="wiki-title-error" role="alert" className="mt-2 text-sm text-danger">
            {shownTitleError}
          </p>
        ) : null}
        <p className="mt-2 text-sm text-muted">
          content/{trimmedTitle || "…"}.md
          {originalTitle && trimmedTitle === originalTitle && updatedAt
            ? ` · 최근 수정 ${formatSeoul(updatedAt)}`
            : ""}
        </p>
      </div>

      <label htmlFor="wiki-editor" className="mt-5 block text-sm font-medium">
        마크다운 본문
      </label>
      <textarea
        id="wiki-editor"
        value={content}
        onChange={(event) => setContent(event.target.value)}
        spellCheck={false}
        placeholder={"# 제목\n\n본문을 마크다운으로 작성합니다.\n[[다른 문서]]"}
        className="mt-2 min-h-[52vh] w-full resize-y rounded-md border border-line bg-canvas px-3 py-3 font-mono text-sm leading-6 text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
      />

      {error ? (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void save()}
          disabled={saveDisabled}
          className="inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong disabled:opacity-60"
        >
          {pending === "save" ? "저장 중…" : "저장"}
        </button>
        <Link
          href={cancelHref}
          className="inline-flex h-10 items-center rounded-md border border-line px-4 text-sm font-medium hover:border-accent"
        >
          취소
        </Link>
        {exists && originalTitle ? (
          <button
            type="button"
            onClick={() => void remove()}
            disabled={pending !== null}
            className="inline-flex h-10 items-center rounded-md border border-danger/40 px-4 text-sm font-medium text-danger hover:bg-danger/10 disabled:opacity-60"
          >
            {pending === "delete" ? "삭제 중…" : "삭제"}
          </button>
        ) : null}
      </div>
    </section>
  );
}
