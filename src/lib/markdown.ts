import { wikiPath } from "@/lib/title";

const WIKI_LINK =
  /\[\[([^\]|#\n]+)(?:#([^\]|\n]+))?(?:\|([^\]\n]+))?\]\]/g;

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}_-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function toMarkdownLink(target: string, anchor: string | undefined, label: string | undefined): string {
  const page = target.trim();
  if (!page) return `[[${target}]]`;
  const text = (label ?? (anchor ? `${page}#${anchor}` : page)).trim() || page;
  const safeText = text.replace(/[\[\]]/g, "");
  const hash = anchor?.trim() ? `#${encodeURIComponent(slugify(anchor))}` : "";
  return `[${safeText}](${wikiPath(page)}${hash})`;
}

/** Turn namuwiki-style [[links]] into markdown, leaving fenced and inline code alone. */
export function preprocessWikiLinks(markdown: string): string {
  return markdown
    .split(/(```[\s\S]*?```|`[^`\n]*`)/g)
    .map((part, index) => {
      if (index % 2 === 1) return part;
      return part.replace(WIKI_LINK, (_match, target: string, anchor?: string, label?: string) =>
        toMarkdownLink(target, anchor, label),
      );
    })
    .join("");
}
