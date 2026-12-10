import "server-only";

import { io } from "next/cache";
import fs from "fs/promises";
import path from "path";
import { normalizeTitle, titleIssue, type WikiMeta } from "@/lib/title";

export const CONTENT_DIR = path.join(process.cwd(), "content");

const MAX_CONTENT_LENGTH = 500_000;

export class WikiError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "WikiError";
    this.status = status;
  }
}

export function assertSafeTitle(raw: string): string {
  const issue = titleIssue(raw);
  if (issue) throw new WikiError(issue, 400);
  return normalizeTitle(raw);
}

function contentFile(title: string): string {
  const root = path.resolve(CONTENT_DIR);
  const file = path.resolve(root, `${title}.md`);
  if (!file.startsWith(`${root}${path.sep}`)) {
    throw new WikiError("문서 제목에 사용할 수 없는 문자가 있습니다.", 400);
  }
  return file;
}

async function ensureContentDir(): Promise<void> {
  await fs.mkdir(CONTENT_DIR, { recursive: true });
}

export async function listDocuments(): Promise<WikiMeta[]> {
  await io();
  await ensureContentDir();
  const entries = await fs.readdir(CONTENT_DIR, { withFileTypes: true });
  const documents: WikiMeta[] = [];

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".md") || entry.name.startsWith(".")) {
      continue;
    }
    const title = entry.name.slice(0, -".md".length);
    const stat = await fs.stat(path.join(CONTENT_DIR, entry.name));
    documents.push({ title, updatedAt: stat.mtime.toISOString() });
  }

  documents.sort((a, b) => {
    if (a.updatedAt === b.updatedAt) return a.title.localeCompare(b.title, "ko");
    return a.updatedAt < b.updatedAt ? 1 : -1;
  });
  return documents;
}

async function markdownNames(): Promise<string[]> {
  await ensureContentDir();
  const entries = await fs.readdir(CONTENT_DIR, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md") && !entry.name.startsWith("."))
    .map((entry) => entry.name);
}

function matchFile(title: string, names: readonly string[]): string | null {
  const desired = `${title}.md`;
  if (names.includes(desired)) return desired;
  const folded = desired.toLowerCase();
  return names.find((name) => name.toLowerCase() === folded) ?? null;
}

function fileFromName(fileName: string): string {
  if (fileName !== path.basename(fileName) || fileName.startsWith(".") || !fileName.endsWith(".md")) {
    throw new WikiError("문서 제목에 사용할 수 없는 문자가 있습니다.", 400);
  }
  const root = path.resolve(CONTENT_DIR);
  const file = path.resolve(root, fileName);
  if (file !== root && !file.startsWith(`${root}${path.sep}`)) {
    throw new WikiError("문서 제목에 사용할 수 없는 문자가 있습니다.", 400);
  }
  return file;
}

function assertContent(content: string): void {
  if (typeof content !== "string") {
    throw new WikiError("본문은 문자열이어야 합니다.", 400);
  }
  if (content.length > MAX_CONTENT_LENGTH) {
    throw new WikiError("본문이 너무 깁니다.", 400);
  }
}

export async function readDocument(
  rawTitle: string,
): Promise<{ title: string; content: string; updatedAt: string } | null> {
  await io();
  const title = assertSafeTitle(rawTitle);
  const match = matchFile(title, await markdownNames());
  if (!match) return null;
  const file = fileFromName(match);
  const [content, stat] = await Promise.all([fs.readFile(file, "utf8"), fs.stat(file)]);
  return { title: match.slice(0, -".md".length), content, updatedAt: stat.mtime.toISOString() };
}

async function writeFileAtomic(file: string, content: string): Promise<string> {
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(temporary, content, "utf8");
  try {
    await fs.rename(temporary, file);
  } catch (error) {
    await fs.rm(temporary, { force: true });
    throw error;
  }
  const stat = await fs.stat(file);
  return stat.mtime.toISOString();
}

export async function writeDocument(
  rawTitle: string,
  content: string,
): Promise<{ title: string; updatedAt: string }> {
  await io();
  assertContent(content);
  const title = assertSafeTitle(rawTitle);
  await ensureContentDir();
  const file = contentFile(title);
  const updatedAt = await writeFileAtomic(file, content);
  return { title, updatedAt };
}

/**
 * Create or update a document. A renamed title is written first, then the
 * previous file is moved to `content/.trash`. Other documents' `[[links]]`
 * are not rewritten.
 */
export async function saveDocument(input: {
  currentTitle: string;
  nextTitle: string;
  content: string;
  create: boolean;
}): Promise<{ title: string; updatedAt: string }> {
  await io();
  assertContent(input.content);
  const current = assertSafeTitle(input.currentTitle);
  const next = assertSafeTitle(input.nextTitle);
  const names = await markdownNames();
  const currentMatch = matchFile(current, names);
  const nextMatch = matchFile(next, names);

  if (input.create || !currentMatch) {
    if (nextMatch) throw new WikiError("이미 존재하는 문서입니다.", 409);
    return writeDocument(next, input.content);
  }

  if (nextMatch && nextMatch.toLowerCase() === currentMatch.toLowerCase()) {
    const file = fileFromName(currentMatch);
    const updatedAt = await writeFileAtomic(file, input.content);
    return { title: currentMatch.slice(0, -".md".length), updatedAt };
  }
  if (nextMatch) throw new WikiError("이미 존재하는 문서입니다.", 409);

  const saved = await writeDocument(next, input.content);
  await moveToTrash(currentMatch);
  return saved;
}

async function moveToTrash(fileName: string): Promise<void> {
  const source = fileFromName(fileName);
  const root = path.resolve(CONTENT_DIR);
  const trashDir = path.resolve(root, ".trash");
  await fs.mkdir(trashDir, { recursive: true });
  const dest = path.resolve(trashDir, `${Date.now()}-0-${fileName}`);
  if (!dest.startsWith(`${root}${path.sep}`)) {
    throw new WikiError("문서 제목에 사용할 수 없는 문자가 있습니다.", 400);
  }
  await fs.rename(source, dest);
}

export async function deleteDocument(rawTitle: string): Promise<void> {
  await io();
  const title = assertSafeTitle(rawTitle);
  const match = matchFile(title, await markdownNames());
  if (!match) throw new WikiError("문서가 없습니다.", 404);
  await fs.unlink(fileFromName(match));
}

export async function randomDocument(): Promise<WikiMeta | null> {
  const documents = await listDocuments();
  if (documents.length === 0) return null;
  const index = Math.floor(Math.random() * documents.length);
  return documents[index] ?? null;
}
