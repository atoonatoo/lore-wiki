import Link from "next/link";
import { FRONT_PAGE, wikiPath } from "@/lib/title";

export default function NotFound() {
  return (
    <section className="rounded-lg border border-line bg-surface px-5 py-10 text-center">
      <h1 className="text-xl font-semibold">페이지를 찾을 수 없습니다</h1>
      <Link href={wikiPath(FRONT_PAGE)} className="mt-4 inline-flex text-sm font-medium text-link hover:underline">
        대문으로
      </Link>
    </section>
  );
}
