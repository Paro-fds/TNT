import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/auth/auth-layout";
import { SignInForm } from "@/components/auth/sign-in-form";
import { getCurrentMember } from "@/server/auth/session";

export const metadata: Metadata = { title: "Connexion · Suivi PFE TNT" };

export default async function SignInPage() {
  if (await getCurrentMember()) redirect("/");
  return (
    <AuthLayout description="Connectez-vous pour accéder à l’espace du projet de migration vers la TNT." eyebrow="ESPACE DU GROUPE" title="Connexion">
      <SignInForm />
    </AuthLayout>
  );
}
