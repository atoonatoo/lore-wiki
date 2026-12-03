"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { wikiPath } from "@/lib/title";

export function RandomButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function openRandom() {
    setPending(true);
    try {
      const response = await fetch("/api/random", { cache: "no-store" });
      const data = (await response.json().catch(() => null)) as { title?: string | null } | null;
      if (!response.ok || !data?.title) {
        window.alert("열 수 있는 문서가 없습니다.");
        return;
      }
      router.push(wikiPath(data.title));
    } catch {
      window.alert("랜덤 문서를 불러오지 못했습니다.");
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void openRandom()}
      disabled={pending}
      className="inline-flex h-10 items-center rounded-md border border-line bg-surface px-3 text-sm font-medium hover:border-accent hover:text-accent disabled:opacity-60"
    >
      <span className="sm:hidden">{pending ? "…" : "랜덤"}</span>
      <span className="hidden sm:inline">{pending ? "이동 중…" : "랜덤 문서"}</span>
    </button>
  );
}
