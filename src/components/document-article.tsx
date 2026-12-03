import Link from "next/link";
import { formatSeoul } from "@/lib/format";
import { editPath } from "@/lib/title";
import { WikiError, assertSafeTitle, readDocument } from "@/lib/wiki";
import { MarkdownView } from "@/components/markdown-view";

export async function DocumentArticle({ rawTitle }: { rawTitle: string }) {
  let title: string;
  try {
    title = assertSafeTitle(rawTitle);
  } catch (error) {
    const message = error instanceof WikiError ? error.message : "문서를 열 수 없습니다.";
    return (
      <section className="rounded-lg border border-line bg-surface px-5 py-10 text-center sm:px-8">
        <h1 className="text-xl font-semibold">문서를 열 수 없습니다</h1>
        <p className="mt-2 text-muted">{message}</p>
      </section>
    );
  }

  const document = await readDocument(title);

  if (!document) {
    return (
      <article className="rounded-lg border border-line bg-surface px-5 py-8 sm:px-8">
        <h1 className="border-b-2 border-accent pb-3 text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-8 text-lg">문서가 없습니다.</p>
        <p className="mt-2 text-sm text-muted">이 제목으로 새 마크다운 문서를 만들 수 있습니다.</p>
        <Link
          href={editPath(title)}
          className="mt-6 inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
        >
          새 문서 작성
        </Link>
      </article>
    );
  }

  return (
    <article className="rounded-lg border border-line bg-surface px-5 py-6 sm:px-8 sm:py-7">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-accent pb-3">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold tracking-tight break-keep">{document.title}</h1>
          <p className="mt-1 text-sm text-muted">최근 수정 {formatSeoul(document.updatedAt)}</p>
        </div>
        <Link
          href={editPath(document.title)}
          className="inline-flex h-9 items-center rounded-md border border-line px-3 text-sm font-medium hover:border-accent hover:text-accent"
        >
          편집
        </Link>
      </header>
      <div className="pt-5">
        <MarkdownView markdown={document.content} />
      </div>
    </article>
  );
}
