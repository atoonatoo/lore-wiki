import type { ReactNode } from "react";
import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { preprocessWikiLinks, slugify } from "@/lib/markdown";
import { editPath, wikiPath } from "@/lib/title";

function plainText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  if (typeof node === "object" && "props" in node) {
    const props = (node as { props?: { children?: ReactNode } }).props;
    return plainText(props?.children);
  }
  return "";
}

function normalizeAppHref(href: string): string {
  const hashIndex = href.indexOf("#");
  const path = hashIndex === -1 ? href : href.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : href.slice(hashIndex);
  const prefix = path.startsWith("/edit/") ? "/edit/" : path.startsWith("/w/") ? "/w/" : "";
  if (!prefix) return href;
  const rawTitle = path.slice(prefix.length);
  if (!rawTitle) return href;
  const encoded = prefix === "/edit/" ? editPath(rawTitle) : wikiPath(rawTitle);
  return `${encoded}${hash}`;
}

function heading(level: 1 | 2 | 3 | 4): Components["h1"] {
  const Tag = `h${level}` as const;
  function Heading({ children }: { children?: ReactNode }) {
    const id = slugify(plainText(children));
    return <Tag id={id || undefined}>{children}</Tag>;
  }
  return Heading;
}

const components: Components = {
  h1: heading(1),
  h2: heading(2),
  h3: heading(3),
  h4: heading(4),
  a: ({ href, children }) => {
    if (!href) return <span>{children}</span>;
    const normalized = normalizeAppHref(href);
    if (normalized.startsWith("/")) {
      return (
        <Link href={normalized} className="text-link hover:underline">
          {children}
        </Link>
      );
    }
    return (
      <a href={normalized} className="text-link hover:underline" target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  },
};

export function MarkdownView({ markdown }: { markdown: string }) {
  return (
    <div className="wiki-prose prose prose-neutral max-w-none dark:prose-invert prose-headings:font-semibold prose-headings:text-ink prose-p:text-ink prose-li:text-ink prose-strong:text-ink prose-a:text-link prose-a:no-underline prose-blockquote:border-accent prose-hr:border-line prose-th:border-line prose-td:border-line prose-pre:bg-codebg prose-pre:text-ink">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {preprocessWikiLinks(markdown)}
      </ReactMarkdown>
    </div>
  );
}
