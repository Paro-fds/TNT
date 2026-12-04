"use server";

import { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/server/auth/auth";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { user } from "@/server/db/schema";

export type PasswordFormState = { error?: string };

const MIN_LENGTH = 10;

export async function changePassword(_previous: PasswordFormState, formData: FormData): Promise<PasswordFormState> {
  const member = await requireMember({ allowPendingPasswordChange: true });
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");

  if (!currentPassword || !newPassword) return { error: "Renseignez votre mot de passe actuel et le nouveau." };
  if (newPassword.length < MIN_LENGTH) return { error: `Le nouveau mot de passe doit comporter au moins ${MIN_LENGTH} caractères.` };
  if (newPassword !== confirmation) return { error: "La confirmation ne correspond pas au nouveau mot de passe." };
  if (newPassword === currentPassword) return { error: "Choisissez un mot de passe différent du mot de passe actuel." };

  try {
    await auth.api.changePassword({ body: { currentPassword, newPassword, revokeOtherSessions: true }, headers: await headers() });
  } catch (error) {
    if (error instanceof APIError) return { error: "Le mot de passe actuel est incorrect." };
    throw error;
  }

  await getDb().update(user).set({ mustChangePassword: false }).where(eq(user.id, member.userId));
  redirect("/");
}
