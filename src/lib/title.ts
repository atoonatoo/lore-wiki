const MAX_DECODE_PASSES = 2;

/** Percent-encoded titles are decoded, including a second pass for double encoding. */
export function decodeWikiTitle(raw: string): string {
  let current = raw;
  for (let pass = 0; pass < MAX_DECODE_PASSES; pass += 1) {
    if (!/%[0-9A-Fa-f]{2}/.test(current)) break;
    try {
      const decoded = decodeURIComponent(current);
      if (decoded === current) break;
      current = decoded;
    } catch {
      break;
    }
  }
  return current;
}

export function normalizeTitle(raw: string): string {
  return decodeWikiTitle(raw).normalize("NFC").trim();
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

export const FRONT_PAGE = "대문";

export type WikiMeta = {
  title: string;
  updatedAt: string;
};
