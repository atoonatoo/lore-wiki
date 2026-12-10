import { NO_STORE, wikiErrorResponse } from "@/lib/http";
import { normalizeTitle } from "@/lib/title";
import { listDocuments, saveDocument } from "@/lib/wiki";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = normalizeTitle(url.searchParams.get("q") ?? "").toLowerCase();
    const documents = await listDocuments();
    const filtered = query
      ? documents.filter((document) => document.title.toLowerCase().includes(query))
      : documents;
    return Response.json({ documents: filtered }, { headers: NO_STORE });
  } catch (error) {
    return wikiErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as { title?: unknown; content?: unknown } | null;
    if (!body || typeof body.title !== "string" || typeof body.content !== "string") {
      return Response.json({ error: "제목과 본문을 확인해 주세요." }, { status: 400, headers: NO_STORE });
    }
    const saved = await saveDocument({
      currentTitle: body.title,
      nextTitle: body.title,
      content: body.content,
      create: true,
    });
    return Response.json(saved, { headers: NO_STORE });
  } catch (error) {
    return wikiErrorResponse(error);
  }
}
