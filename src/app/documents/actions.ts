"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { createDocument, deleteDocument, DocumentInputError, type RawDocumentInput, updateDocument } from "@/server/documents/document-store";
import { DocumentRuleError } from "@/server/domain/document-rules";
import { FileRuleError } from "@/server/domain/file-rules";
import { StorageUnavailableError } from "@/server/files/blob-storage";
import type { Actor } from "@/server/tasks/task-store";

export type DocumentFormState = { error?: string };

async function currentActor(): Promise<Actor> {
  const member = await requireMember();
  return { memberId: member.memberId, role: member.role, projectId: member.projectId };
}

function readForm(formData: FormData): RawDocumentInput {
  return {
    title: formData.get("title"),
    description: formData.get("description"),
    category: formData.get("category"),
    requirementIds: formData.getAll("requirementIds"),
  };
}

function knownError(error: unknown): string | null {
  if (error instanceof DocumentInputError || error instanceof DocumentRuleError || error instanceof FileRuleError || error instanceof StorageUnavailableError) return error.message;
  return null;
}

export async function createDocumentAction(_previous: DocumentFormState, formData: FormData): Promise<DocumentFormState> {
  const actor = await currentActor();
  let id: string;
  try {
    id = await createDocument(getDb(), actor, { ...readForm(formData), files: formData.get("files") });
  } catch (error) {
    const message = knownError(error);
    if (message) return { error: message };
    throw error;
  }
  revalidatePath("/documents");
  redirect(`/documents/${id}`);
}

export async function updateDocumentAction(documentId: string, _previous: DocumentFormState, formData: FormData): Promise<DocumentFormState> {
  const actor = await currentActor();
  try {
    await updateDocument(getDb(), actor, documentId, readForm(formData));
  } catch (error) {
    const message = knownError(error);
    if (message) return { error: message };
    throw error;
  }
  revalidatePath("/documents");
  revalidatePath(`/documents/${documentId}`);
  redirect(`/documents/${documentId}`);
}

export async function deleteDocumentAction(documentId: string): Promise<DocumentFormState> {
  const actor = await currentActor();
  try {
    await deleteDocument(getDb(), actor, documentId);
  } catch (error) {
    const message = knownError(error);
    if (message) return { error: message };
    throw error;
  }
  revalidatePath("/documents");
  redirect("/documents");
}
