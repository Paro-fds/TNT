import { notFound } from "next/navigation";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { signedReadUrl } from "@/server/files/blob-storage";
import { getAttachment } from "@/server/files/file-store";

/**
 * Téléchargement d'un fichier joint : réservé aux participants du projet.
 * Après vérification, redirection vers une URL signée valable cinq minutes ; aucun lien public n'existe.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  const file = await getAttachment(getDb(), member.projectId, id);
  if (!file) notFound();
  const url = await signedReadUrl(file.pathname);
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}
