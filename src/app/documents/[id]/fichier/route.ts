import { notFound } from "next/navigation";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { getDocumentFile } from "@/server/documents/document-store";
import { signedReadUrl } from "@/server/files/blob-storage";

/** Fichier d'un document : réservé aux participants du projet, puis URL signée de cinq minutes. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  const file = await getDocumentFile(getDb(), member.projectId, id);
  if (!file) notFound();
  const url = await signedReadUrl(file.pathname);
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}
