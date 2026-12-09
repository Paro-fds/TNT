"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import {
  createDeliverable,
  DeliverableInputError,
  deleteDeliverable,
  type RawDeliverableInput,
  reopenDeliverable,
  reviewDeliverable,
  submitDeliverable,
  updateDeliverable,
} from "@/server/deliverables/deliverable-store";
import { DeliverableRuleError } from "@/server/domain/deliverable-rules";
import { FileRuleError } from "@/server/domain/file-rules";
import { AccessDeniedError } from "@/server/domain/permissions";
import { StorageUnavailableError } from "@/server/files/blob-storage";
import type { Actor } from "@/server/tasks/task-store";

export type DeliverableFormState = { error?: string };
export type DeliverableStepState = { error?: string; done?: number };

async function currentActor(): Promise<Actor> {
  const member = await requireMember();
  return { memberId: member.memberId, role: member.role, projectId: member.projectId };
}

function readForm(formData: FormData): RawDeliverableInput {
  return {
    title: formData.get("title"),
    description: formData.get("description"),
    dueWeek: formData.get("dueWeek"),
    assigneeIds: formData.getAll("assigneeIds"),
    requirementIds: formData.getAll("requirementIds"),
  };
}

function knownError(error: unknown): string | null {
  if (error instanceof DeliverableInputError || error instanceof DeliverableRuleError || error instanceof AccessDeniedError) return error.message;
  if (error instanceof FileRuleError || error instanceof StorageUnavailableError) return error.message;
  return null;
}

/** Les livrables nourrissent aussi les pages Revues et Exigences (satisfaction calculée). */
function refresh(deliverableId?: string) {
  revalidatePath("/livrables");
  if (deliverableId) revalidatePath(`/livrables/${deliverableId}`);
  revalidatePath("/revues");
  revalidatePath("/exigences");
}

export async function createDeliverableAction(_previous: DeliverableFormState, formData: FormData): Promise<DeliverableFormState> {
  const actor = await currentActor();
  let id: string;
  try {
    id = await createDeliverable(getDb(), actor, readForm(formData));
  } catch (error) {
    const message = knownError(error);
    if (message) return { error: message };
    throw error;
  }
  refresh();
  redirect(`/livrables/${id}`);
}

export async function updateDeliverableAction(deliverableId: string, _previous: DeliverableFormState, formData: FormData): Promise<DeliverableFormState> {
  const actor = await currentActor();
  try {
    await updateDeliverable(getDb(), actor, deliverableId, readForm(formData));
  } catch (error) {
    const message = knownError(error);
    if (message) return { error: message };
    throw error;
  }
  refresh(deliverableId);
  redirect(`/livrables/${deliverableId}`);
}

export async function deleteDeliverableAction(deliverableId: string): Promise<DeliverableFormState> {
  const actor = await currentActor();
  try {
    await deleteDeliverable(getDb(), actor, deliverableId);
  } catch (error) {
    const message = knownError(error);
    if (message) return { error: message };
    throw error;
  }
  refresh();
  redirect("/livrables");
}

async function step(deliverableId: string, previous: DeliverableStepState, operation: (actor: Actor) => Promise<void>): Promise<DeliverableStepState> {
  const actor = await currentActor();
  try {
    await operation(actor);
  } catch (error) {
    const message = knownError(error);
    if (message) return { error: message };
    throw error;
  }
  refresh(deliverableId);
  return { done: (previous.done ?? 0) + 1 };
}

export async function submitDeliverableAction(deliverableId: string, previous: DeliverableStepState, formData: FormData): Promise<DeliverableStepState> {
  return step(deliverableId, previous, (actor) =>
    submitDeliverable(getDb(), actor, deliverableId, { title: formData.get("title"), comment: formData.get("comment"), externalUrl: formData.get("externalUrl"), files: formData.get("files") }),
  );
}

export async function reviewDeliverableAction(deliverableId: string, previous: DeliverableStepState, formData: FormData): Promise<DeliverableStepState> {
  return step(deliverableId, previous, (actor) => reviewDeliverable(getDb(), actor, deliverableId, formData.get("decision"), formData.get("comment")));
}

export async function reopenDeliverableAction(deliverableId: string, previous: DeliverableStepState, formData: FormData): Promise<DeliverableStepState> {
  return step(deliverableId, previous, (actor) => reopenDeliverable(getDb(), actor, deliverableId, formData.get("comment")));
}
