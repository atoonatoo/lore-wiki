import type { Metadata } from "next";
import { Suspense } from "react";
import { ArticleSkeleton } from "@/components/article-skeleton";
import { Editor } from "@/components/editor";
import { normalizeTitle, readRouteTitle } from "@/lib/title";
import { WikiError, assertSafeTitle, readDocument } from "@/lib/wiki";

type EditPageProps = {
  params: Promise<{ title: string }>;
};

export async function generateMetadata({ params }: EditPageProps): Promise<Metadata> {
  const { title } = await params;
  const decoded = normalizeTitle(title);
  return { title: decoded ? `${decoded} 편집` : "문서 편집" };
}

export default function EditDocumentPage({ params }: EditPageProps) {
  return (
    <Suspense fallback={<ArticleSkeleton label="편집기를 불러오는 중…" />}>
      <EditorFromParams params={params} />
    </Suspense>
  );
}

async function EditorFromParams({ params }: EditPageProps) {
  const { title: encodedTitle } = await params;
  const rawTitle = readRouteTitle(encodedTitle);
  let title: string;
  try {
    title = assertSafeTitle(rawTitle);
  } catch (error) {
    const message = error instanceof WikiError ? error.message : "문서를 열 수 없습니다.";
    return (
      <section className="rounded-lg border border-line bg-surface px-5 py-10 text-center">
        <h1 className="text-xl font-semibold">문서를 편집할 수 없습니다</h1>
        <p className="mt-2 text-muted">{message}</p>
      </section>
    );
  }

  const document = await readDocument(title);
  return (
    <Editor
      key={document?.title ?? title}
      initialTitle={document?.title ?? title}
      originalTitle={document?.title ?? null}
      initialContent={document?.content ?? ""}
      exists={document !== null}
      updatedAt={document?.updatedAt ?? null}
    />
  );
}
