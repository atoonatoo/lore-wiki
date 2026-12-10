"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { formatSeoul } from "@/lib/format";
import { decodeWikiTitle, wikiPath, type WikiMeta } from "@/lib/title";

export function Sidebar() {
  const pathname = usePathname();
  const [documents, setDocuments] = useState<WikiMeta[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/docs", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("list failed");
        return (await response.json()) as { documents?: WikiMeta[] };
      })
      .then((data) => {
        if (cancelled) return;
        setDocuments((data.documents ?? []).slice(0, 10));
        setFailed(false);
      })
      .catch(() => {
        if (cancelled) return;
        setFailed(true);
        setDocuments([]);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname, reloadKey]);

  return (
    <aside className="rounded-lg border border-line bg-surface p-4 lg:sticky lg:top-[4.5rem]">
      <h2 className="border-b-2 border-accent pb-2 text-base font-semibold">최근 변경</h2>
      {documents === null ? (
        <p className="mt-3 text-sm text-muted">불러오는 중…</p>
      ) : failed ? (
        <div className="mt-3">
          <p className="text-sm text-muted">최근 변경을 불러오지 못했습니다.</p>
          <button
            type="button"
            onClick={() => {
              setFailed(false);
              setDocuments(null);
              setReloadKey((value) => value + 1);
            }}
            className="mt-2 text-sm font-medium text-link hover:underline"
          >
            다시 시도
          </button>
        </div>
      ) : documents.length === 0 ? (
        <p className="mt-3 text-sm text-muted">최근 변경된 문서가 없습니다.</p>
      ) : (
        <ol className="mt-2 divide-y divide-line">
          {documents.map((document) => {
            const href = wikiPath(document.title);
            const decodedPath = safeDecodePath(pathname);
            const active = pathname === href || decodedPath === `/w/${document.title}`;
            return (
              <li key={document.title}>
                <Link
                  href={href}
                  className={`block py-2.5 ${active ? "text-accent" : "hover:text-accent"}`}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="block truncate text-sm font-medium">{document.title}</span>
                  <span className="mt-0.5 block text-xs text-muted">{formatSeoul(document.updatedAt)}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </aside>
  );
}

function safeDecodePath(pathname: string): string {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return decodeWikiTitle(pathname);
  }
}
