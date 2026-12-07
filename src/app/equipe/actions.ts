"use server";

import { revalidatePath } from "next/cache";
import { AccountInputError, createAccount, resetPassword } from "@/server/accounts/account-store";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { AccessDeniedError, assignableRoles, canManageAccounts, type AssignableRole } from "@/server/domain/permissions";

export type CreateAccountState = {
  error?: string;
  created?: { name: string; email: string; temporaryPassword: string };
  values?: { name: string; email: string; role: string; initials: string; planRef: string };
};

export async function createMemberAccount(_previous: CreateAccountState, formData: FormData): Promise<CreateAccountState> {
  const actor = await requireMember();
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    role: String(formData.get("role") ?? ""),
    initials: String(formData.get("initials") ?? ""),
    planRef: String(formData.get("planRef") ?? ""),
  };

  if (!canManageAccounts(actor.role)) return { error: new AccessDeniedError().message };
  if (!assignableRoles.includes(values.role as AssignableRole)) return { error: "Choisissez le rôle Membre ou Encadreur.", values };

  try {
    const created = await createAccount(getDb(), {
      projectId: actor.projectId,
      createdBy: actor.memberId,
      name: values.name,
      email: values.email,
      role: values.role as AssignableRole,
      initials: values.initials,
      planRef: values.role === "membre" ? values.planRef : null,
    });
    revalidatePath("/equipe");
    return { created: { name: values.name.trim(), email: created.email, temporaryPassword: created.temporaryPassword } };
  } catch (error) {
    if (error instanceof AccountInputError) return { error: error.message, values };
    throw error;
  }
}

export type ResetPasswordState = { error?: string; temporaryPassword?: string };

/** Réservé au responsable, pour un membre ou l'encadreur ; la règle est revérifiée dans le cas d'usage. */
export async function resetMemberPassword(targetMemberId: string): Promise<ResetPasswordState> {
  const actor = await requireMember();
  if (!canManageAccounts(actor.role)) return { error: new AccessDeniedError().message };
  try {
    const reset = await resetPassword(getDb(), { projectId: actor.projectId, targetMemberId, actor: { memberId: actor.memberId, role: actor.role } });
    revalidatePath("/equipe");
    return { temporaryPassword: reset.temporaryPassword };
  } catch (error) {
    if (error instanceof AccountInputError || error instanceof AccessDeniedError) return { error: error.message };
    throw error;
  }
}
