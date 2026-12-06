import { readFile } from "node:fs/promises";
import path from "node:path";
import { requireMember } from "@/server/auth/session";
import { isWordDocumentKey, wordDocuments } from "@/server/documents/catalog";
import { markdownToDocx } from "@/server/documents/markdown-to-docx";

export const runtime = "nodejs";

/** Génère à la demande le .docx d'un document de docs/ ; réservé aux membres du projet. */
export async function GET(_request: Request, { params }: { params: Promise<{ document: string }> }) {
  await requireMember();
  const { document } = await params;
  if (!isWordDocumentKey(document)) return new Response("Document inconnu.", { status: 404 });

  const { source, fileName } = wordDocuments[document];
  const markdown = await readFile(path.join(process.cwd(), "docs", source), "utf8");
  const { buffer } = await markdownToDocx(markdown);

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
