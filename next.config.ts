import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // La route d'export Word lit les documents Markdown à l'exécution : les inclure dans le déploiement.
  outputFileTracingIncludes: {
    "/gestion-projet/export/[document]": ["./docs/1[0-2]-*.md"],
  },
};

export default nextConfig;
