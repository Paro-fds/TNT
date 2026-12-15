import { getCurrentMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { DeliverableRuleError } from "@/server/domain/deliverable-rules";
import { DocumentRuleError } from "@/server/domain/document-rules";
import { FileRuleError } from "@/server/domain/file-rules";
import { createUploadToken, StorageUnavailableError } from "@/server/files/blob-storage";
import { authorizeUpload } from "@/server/files/file-store";

/**
 * Autorisation d'envoi d'un fichier : joint à la prochaine version d'un livrable, ou document de l'espace Documents.
 * Corps : { target: "deliverable" | "document", deliverableId?, name, size }. Réponse : { pathname, contentType, token } ou { error }.
 * Le navigateur envoie ensuite le fichier directement au stockage avec ce jeton.
 */
export async function POST(request: Request) {
  const member = await getCurrentMember();
  if (!member || member.mustChangePassword) return Response.json({ error: "Session expirée : reconnectez-vous." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Demande illisible." }, { status: 400 });
  }

  try {
    const actor = { memberId: member.memberId, role: member.role, projectId: member.projectId };
    const grant = await authorizeUpload(getDb(), actor, { target: body.target, deliverableId: body.deliverableId, name: body.name, size: body.size });
    const token = await createUploadToken(grant);
    return Response.json({ pathname: grant.pathname, contentType: grant.contentType, token }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof FileRuleError || error instanceof DeliverableRuleError || error instanceof DocumentRuleError || error instanceof StorageUnavailableError) {
      const forbidden = error instanceof DeliverableRuleError || error instanceof DocumentRuleError;
      return Response.json({ error: error.message }, { status: forbidden ? 403 : 400 });
    }
    throw error;
  }
}
