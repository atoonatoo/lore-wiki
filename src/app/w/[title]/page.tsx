import type { Metadata } from "next";
import { Suspense } from "react";
import { ArticleSkeleton } from "@/components/article-skeleton";
import { DocumentArticle } from "@/components/document-article";
import { normalizeTitle, readRouteTitle } from "@/lib/title";

type WikiPageProps = {
  params: Promise<{ title: string }>;
};

export async function generateMetadata({ params }: WikiPageProps): Promise<Metadata> {
  const { title } = await params;
  const decoded = normalizeTitle(title);
  return { title: decoded || "문서" };
}

export default function WikiDocumentPage({ params }: WikiPageProps) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <DocumentFromParams params={params} />
    </Suspense>
  );
}

async function DocumentFromParams({ params }: WikiPageProps) {
  const { title } = await params;
  return <DocumentArticle rawTitle={readRouteTitle(title)} />;
}
