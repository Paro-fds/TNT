"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { AccessDeniedError } from "@/server/domain/permissions";
import { type TaskAction, TaskRuleError } from "@/server/domain/task-rules";
import {
  type Actor,
  changeTaskStatus,
  createActivity,
  createTask,
  deleteActivity,
  deleteTask,
  renameActivity,
  type RawTaskInput,
  TaskInputError,
  updateTask,
} from "@/server/tasks/task-store";

export type TaskFormState = { error?: string };
export type TaskStatusState = { error?: string; done?: number };

async function currentActor(): Promise<Actor> {
  const member = await requireMember();
  return { memberId: member.memberId, role: member.role, projectId: member.projectId };
}

function readTaskForm(formData: FormData): RawTaskInput {
  return {
    title: formData.get("title"),
    description: formData.get("description"),
    weekNumber: formData.get("weekNumber"),
    dueWeek: formData.get("dueWeek"),
    priority: formData.get("priority"),
    estimatedHours: formData.get("estimatedHours"),
    assigneeIds: formData.getAll("assigneeIds"),
    plannedResponsibilityId: formData.get("plannedResponsibilityId"),
    activityId: formData.get("activityId"),
    requirementIds: formData.getAll("requirementIds"),
    dependencyIds: formData.getAll("dependencyIds"),
  };
}

/** Erreurs prévues → message affichable ; les autres remontent. */
function knownError(error: unknown): string | null {
  if (error instanceof TaskInputError || error instanceof TaskRuleError || error instanceof AccessDeniedError) return error.message;
  return null;
}

export async function createTaskAction(_previous: TaskFormState, formData: FormData): Promise<TaskFormState> {
  const actor = await currentActor();
  let id: string;
  try {
    id = await createTask(getDb(), actor, readTaskForm(formData));
  } catch (error) {
    const message = knownError(error);
    if (message) return { error: message };
    throw error;
  }
  revalidatePath("/taches");
  redirect(`/taches/${id}`);
}

export async function updateTaskAction(taskId: string, _previous: TaskFormState, formData: FormData): Promise<TaskFormState> {
  const actor = await currentActor();
  try {
    await updateTask(getDb(), actor, taskId, readTaskForm(formData));
  } catch (error) {
    const message = knownError(error);
    if (message) return { error: message };
    throw error;
  }
  revalidatePath("/taches");
  revalidatePath(`/taches/${taskId}`);
  redirect(`/taches/${taskId}`);
}

export async function deleteTaskAction(taskId: string): Promise<TaskFormState> {
  const actor = await currentActor();
  try {
    await deleteTask(getDb(), actor, taskId);
  } catch (error) {
    const message = knownError(error);
    if (message) return { error: message };
    throw error;
  }
  revalidatePath("/taches");
  redirect("/taches");
}

const actions: readonly TaskAction[] = ["start", "submit", "withdraw", "approve", "refuse", "block", "unblock"];

export async function changeTaskStatusAction(taskId: string, previous: TaskStatusState, formData: FormData): Promise<TaskStatusState> {
  const actor = await currentActor();
  const action = String(formData.get("action") ?? "") as TaskAction;
  if (!actions.includes(action)) return { error: "Action inconnue." };
  try {
    await changeTaskStatus(getDb(), actor, taskId, action, String(formData.get("comment") ?? ""));
  } catch (error) {
    const message = knownError(error);
    if (message) return { error: message };
    throw error;
  }
  revalidatePath("/taches");
  revalidatePath(`/taches/${taskId}`);
  return { done: (previous.done ?? 0) + 1 };
}

// ------------------------------------------------------------------ activités

export type ActivityState = { error?: string; done?: number };

async function runActivity(previous: ActivityState, operation: (actor: Actor) => Promise<void>): Promise<ActivityState> {
  const actor = await currentActor();
  try {
    await operation(actor);
  } catch (error) {
    const message = knownError(error);
    if (message) return { error: message };
    throw error;
  }
  revalidatePath("/taches", "layout");
  return { done: (previous.done ?? 0) + 1 };
}

export async function createActivityAction(previous: ActivityState, formData: FormData): Promise<ActivityState> {
  return runActivity(previous, (actor) => createActivity(getDb(), actor, formData.get("weekNumber"), formData.get("title")));
}

export async function renameActivityAction(activityId: string, previous: ActivityState, formData: FormData): Promise<ActivityState> {
  return runActivity(previous, (actor) => renameActivity(getDb(), actor, activityId, formData.get("title")));
}

export async function deleteActivityAction(activityId: string, previous: ActivityState): Promise<ActivityState> {
  return runActivity(previous, (actor) => deleteActivity(getDb(), actor, activityId));
}
