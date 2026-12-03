import { NO_STORE, wikiErrorResponse } from "@/lib/http";
import { normalizeTitle } from "@/lib/title";
import { listDocuments } from "@/lib/wiki";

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
