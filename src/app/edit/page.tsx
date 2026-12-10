import type { Metadata } from "next";
import { Editor } from "@/components/editor";

export const metadata: Metadata = { title: "새 문서" };

export default function NewDocumentPage() {
  return (
    <Editor
      key="new"
      initialTitle=""
      originalTitle={null}
      initialContent=""
      exists={false}
      updatedAt={null}
    />
  );
}
