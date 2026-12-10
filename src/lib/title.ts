/** NFC and trim. The value is already a document title, not a raw URL segment. */
export function normalizeTitle(raw: string): string {
  return raw.normalize("NFC").trim();
}

/**
 * Page params in this Next.js version are percent-encoded again before they
 * reach the page. Decode that once. Do not use this on metadata params, route
 * handler params, or search params — those are already decoded.
 */
export function readRouteTitle(raw: string): string {
  return normalizeTitle(decodeOnce(raw));
}

/** Decode a path or title segment once. A second pass would turn `%25` into `%`. */
export function decodeWikiTitle(raw: string): string {
  return decodeOnce(raw);
}

export function encodeWikiTitle(title: string): string {
  return encodeURIComponent(normalizeTitle(title));
}

export function wikiPath(title: string): string {
  return `/w/${encodeWikiTitle(title)}`;
}

export function editPath(title: string): string {
  return `/edit/${encodeWikiTitle(title)}`;
}

export function apiDocPath(title: string): string {
  return `/api/docs/${encodeWikiTitle(title)}`;
}

/**
 * A markdown href may already contain one `encodeURIComponent` pass.
 * Decode that path segment once, then encode it again through `wikiPath` or
 * `editPath`. Encoding the segment as-is turns `%` into `%25`.
 */
export function normalizeWikiHref(href: string): string {
  const hashIndex = href.indexOf("#");
  const path = hashIndex === -1 ? href : href.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : href.slice(hashIndex);
  const queryIndex = path.indexOf("?");
  const pathname = queryIndex === -1 ? path : path.slice(0, queryIndex);
  const query = queryIndex === -1 ? "" : path.slice(queryIndex);
  const prefix = pathname.startsWith("/edit/") ? "/edit/" : pathname.startsWith("/w/") ? "/w/" : "";
  if (!prefix) return href;
  const segment = pathname.slice(prefix.length);
  if (!segment) return href;
  const title = readRouteTitle(segment);
  const encoded = prefix === "/edit/" ? editPath(title) : wikiPath(title);
  return `${encoded}${query}${hash}`;
}

const MAX_TITLE_LENGTH = 200;
const MAX_FILENAME_BYTES = 240;

/** Korean reasons for a title that cannot be stored. Empty titles are included. */
export function titleIssue(raw: string): string | null {
  const title = normalizeTitle(raw);
  if (!title) return "문서 제목을 입력해 주세요.";
  if (Array.from(title).length > MAX_TITLE_LENGTH) return "문서 제목이 너무 깁니다.";
  if (
    title.startsWith(".") ||
    /[\\/\0]/.test(title) ||
    title.includes("..") ||
    /[\u0000-\u001F\u007F]/.test(title)
  ) {
    return "문서 제목에 사용할 수 없는 문자가 있습니다.";
  }
  if (new TextEncoder().encode(`${title}.md`).length > MAX_FILENAME_BYTES) {
    return "문서 제목이 너무 깁니다.";
  }
  return null;
}

export const FRONT_PAGE = "대문";

export type WikiMeta = {
  title: string;
  updatedAt: string;
};

function decodeOnce(raw: string): string {
  if (!/%[0-9A-Fa-f]{2}/.test(raw)) return raw;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
