export function ArticleSkeleton({ label = "문서를 불러오는 중…" }: { label?: string }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-5 sm:p-6" aria-busy="true">
      <p className="text-sm text-muted">{label}</p>
      <div className="mt-4 h-8 w-40 animate-pulse rounded bg-line" />
      <div className="mt-6 space-y-3">
        <div className="h-4 w-full animate-pulse rounded bg-line" />
        <div className="h-4 w-11/12 animate-pulse rounded bg-line" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-line" />
      </div>
    </div>
  );
}
