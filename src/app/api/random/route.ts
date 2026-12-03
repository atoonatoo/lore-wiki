import { NO_STORE, wikiErrorResponse } from "@/lib/http";
import { randomDocument } from "@/lib/wiki";

export async function GET() {
  try {
    const document = await randomDocument();
    if (!document) {
      return Response.json({ title: null }, { status: 404, headers: NO_STORE });
    }
    return Response.json({ title: document.title }, { headers: NO_STORE });
  } catch (error) {
    return wikiErrorResponse(error);
  }
}
