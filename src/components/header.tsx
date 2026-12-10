import Link from "next/link";
import { RandomButton } from "@/components/random-button";
import { SearchBox } from "@/components/search-box";
import { ThemeToggle } from "@/components/theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-header/95 backdrop-blur">
      <div className="h-1 bg-accent" />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-2.5 lg:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight text-accent">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-accent text-sm font-black text-white">
            로
          </span>
          로어위키
        </Link>
        <div className="ml-auto flex items-center gap-2 sm:order-3">
          <Link
            href="/edit"
            className="inline-flex h-10 items-center rounded-md border border-line bg-surface px-3 text-sm font-medium hover:border-accent hover:text-accent"
          >
            새 문서
          </Link>
          <RandomButton />
          <ThemeToggle />
        </div>
        <div className="w-full sm:order-2 sm:w-auto sm:min-w-0 sm:flex-1">
          <SearchBox />
        </div>
      </div>
    </header>
  );
}
