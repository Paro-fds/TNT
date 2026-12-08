/** Documents Markdown de `docs/` (nom de fichier dans ce dossier) téléchargeables en Word depuis l'application. */
export const wordDocuments = {
  enonce: { source: "10-enonce-du-projet.md", fileName: "PFE-TNT-enonce-du-projet.docx" },
  "phase-1": { source: "11-phase-1-prealable-et-demarrage.md", fileName: "PFE-TNT-phase-1-prealable-et-demarrage.docx" },
  "phase-2": { source: "12-phase-2-definition.md", fileName: "PFE-TNT-phase-2-definition.docx" },
  "phase-4": { source: "13-phase-4-execution-et-suivi.md", fileName: "PFE-TNT-phase-4-execution-et-suivi.docx" },
  "phase-5": { source: "14-phase-5-recette-et-mise-en-exploitation.md", fileName: "PFE-TNT-phase-5-recette-et-mise-en-exploitation.docx" },
  decret: { source: "16-decret-migration-tnt.md", fileName: "PFE-TNT-decret-migration-tnt.docx" },
  "phase-6": { source: "15-phase-6-evaluation.md", fileName: "PFE-TNT-phase-6-evaluation.docx" },
} as const;

export type WordDocumentKey = keyof typeof wordDocuments;

export function isWordDocumentKey(value: string): value is WordDocumentKey {
  return Object.hasOwn(wordDocuments, value);
}

export function wordDownloadHref(key: WordDocumentKey) {
  return `/gestion-projet/export/${key}`;
}
