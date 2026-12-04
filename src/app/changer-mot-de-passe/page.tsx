import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { requireMember } from "@/server/auth/session";

export const metadata: Metadata = { title: "Mot de passe · Suivi PFE TNT" };

export default async function ChangePasswordPage() {
  const member = await requireMember({ allowPendingPasswordChange: true });
  return (
    <AuthLayout
      description={member.mustChangePassword
        ? `Bienvenue, ${member.name}. Remplacez le mot de passe temporaire reçu du responsable avant d’accéder au projet.`
        : "Choisissez un nouveau mot de passe. Vos autres sessions seront fermées."}
      eyebrow="SÉCURITÉ DU COMPTE"
      title={member.mustChangePassword ? "Choisissez votre mot de passe" : "Changer de mot de passe"}
    >
      <ChangePasswordForm />
    </AuthLayout>
  );
}
