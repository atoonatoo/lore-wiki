import { unstable_rethrow } from "next/navigation";
import { WikiError } from "@/lib/wiki";

export const NO_STORE = { "Cache-Control": "no-store" } as const;

export function wikiErrorResponse(error: unknown): Response {
  unstable_rethrow(error);
  if (error instanceof WikiError) {
    return Response.json({ error: error.message }, { status: error.status, headers: NO_STORE });
  }
  console.error(error);
  return Response.json(
    { error: "요청을 처리하지 못했습니다." },
    { status: 500, headers: NO_STORE },
  );
}
