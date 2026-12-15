"use server";

import { revalidatePath } from "next/cache";
import { requireMember } from "@/server/auth/session";
import { addComment, CommentInputError } from "@/server/comments/comment-store";
import { getDb } from "@/server/db";

export type CommentFormState = { error?: string; done?: number };

/** Tout participant commente ; la cible est revérifiée côté serveur (appartenance au projet). */
export async function addCommentAction(target: { kind: string; id: string }, previous: CommentFormState, formData: FormData): Promise<CommentFormState> {
  const member = await requireMember();
  let result;
  try {
    result = await addComment(getDb(), { memberId: member.memberId, role: member.role, projectId: member.projectId }, target, formData.get("body"));
  } catch (error) {
    if (error instanceof CommentInputError) return { error: error.message };
    throw error;
  }
  const { kind, id } = result.target;
  if (kind === "task") {
    revalidatePath(`/taches/${id}`);
    revalidatePath("/taches");
  } else if (kind === "deliverable") {
    revalidatePath(`/livrables/${id}`);
    revalidatePath("/livrables");
  } else if (kind === "document") {
    revalidatePath(`/documents/${id}`);
    revalidatePath("/documents");
  } else {
    revalidatePath("/revues", "layout");
  }
  return { done: (previous.done ?? 0) + 1 };
}
