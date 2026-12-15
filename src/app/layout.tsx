import type { Metadata } from "next";
import "./globals.css";
import "./management.css";
import "./tasks.css";
import "./deliverables.css";
import "./documents.css";

export const metadata: Metadata = {
  title: "Suivi PFE TNT",
  description:
    "Plateforme de suivi du projet de migration vers la télévision numérique terrestre à Port-au-Prince.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
