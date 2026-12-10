import { NO_STORE, wikiErrorResponse } from "@/lib/http";
import { deleteDocument, readDocument, saveDocument } from "@/lib/wiki";

type Context = { params: Promise<{ title: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const { title } = await context.params;
    const document = await readDocument(title);
    if (!document) {
      return Response.json({ error: "문서가 없습니다." }, { status: 404, headers: NO_STORE });
    }
    return Response.json(document, { headers: NO_STORE });
  } catch (error) {
    return wikiErrorResponse(error);
  }
}

export async function PUT(request: Request, context: Context) {
  try {
    const { title } = await context.params;
    const body = (await request.json().catch(() => null)) as {
      content?: unknown;
      nextTitle?: unknown;
    } | null;
    if (!body || typeof body.content !== "string") {
      return Response.json({ error: "본문을 확인해 주세요." }, { status: 400, headers: NO_STORE });
    }
    const nextTitle = typeof body.nextTitle === "string" ? body.nextTitle : title;
    const saved = await saveDocument({
      currentTitle: title,
      nextTitle,
      content: body.content,
      create: false,
    });
    return Response.json(saved, { headers: NO_STORE });
  } catch (error) {
    return wikiErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const { title } = await context.params;
    await deleteDocument(title);
    return Response.json({ ok: true }, { headers: NO_STORE });
  } catch (error) {
    return wikiErrorResponse(error);
  }
}
