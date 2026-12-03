import "server-only";

import { io } from "next/cache";
import fs from "fs/promises";
import path from "path";
import { normalizeTitle, type WikiMeta } from "@/lib/title";

export const CONTENT_DIR = path.join(process.cwd(), "content");

const MAX_CONTENT_LENGTH = 500_000;
const MAX_FILENAME_BYTES = 240;

export class WikiError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "WikiError";
    this.status = status;
  }
}

export function assertSafeTitle(raw: string): string {
  const title = normalizeTitle(raw);
  if (!title) {
    throw new WikiError("문서 제목을 입력해 주세요.", 400);
  }
  if (title.startsWith(".")) {
    throw new WikiError("문서 제목에 사용할 수 없는 문자가 있습니다.", 400);
  }
  if (/[\\/\0]/.test(title) || title.includes("..")) {
    throw new WikiError("문서 제목에 사용할 수 없는 문자가 있습니다.", 400);
  }
  if (/[\u0000-\u001F\u007F]/.test(title)) {
    throw new WikiError("문서 제목에 사용할 수 없는 문자가 있습니다.", 400);
  }
  if (Buffer.byteLength(`${title}.md`, "utf8") > MAX_FILENAME_BYTES) {
    throw new WikiError("문서 제목이 너무 깁니다.", 400);
  }
  return title;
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

export async function readDocument(
  rawTitle: string,
): Promise<{ title: string; content: string; updatedAt: string } | null> {
  await io();
  const title = assertSafeTitle(rawTitle);
  try {
    const file = contentFile(title);
    const [content, stat] = await Promise.all([fs.readFile(file, "utf8"), fs.stat(file)]);
    return { title, content, updatedAt: stat.mtime.toISOString() };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function writeDocument(
  rawTitle: string,
  content: string,
): Promise<{ title: string; updatedAt: string }> {
  if (typeof content !== "string") {
    throw new WikiError("본문은 문자열이어야 합니다.", 400);
  }
  if (content.length > MAX_CONTENT_LENGTH) {
    throw new WikiError("본문이 너무 깁니다.", 400);
  }
  const title = assertSafeTitle(rawTitle);
  await ensureContentDir();
  const file = contentFile(title);
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(temporary, content, "utf8");
  try {
    await fs.rename(temporary, file);
  } catch (error) {
    await fs.rm(temporary, { force: true });
    throw error;
  }
  const stat = await fs.stat(file);
  return { title, updatedAt: stat.mtime.toISOString() };
}

export async function deleteDocument(rawTitle: string): Promise<void> {
  const title = assertSafeTitle(rawTitle);
  try {
    await fs.unlink(contentFile(title));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new WikiError("문서가 없습니다.", 404);
    }
    throw error;
  }
}

export async function randomDocument(): Promise<WikiMeta | null> {
  const documents = await listDocuments();
  if (documents.length === 0) return null;
  const index = Math.floor(Math.random() * documents.length);
  return documents[index] ?? null;
}
