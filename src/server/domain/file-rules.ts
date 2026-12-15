/**
 * Règles des fichiers du projet : fichiers joints aux versions de livrables (tranche 1) et documents
 * de l'espace Documents (tranche 2). Types, tailles et plafond sont communs aux deux.
 * Pures et indépendantes de Next.js, de la base et de Vercel Blob : partagées par le serveur et le navigateur.
 *
 * - Un fichier n'est joint qu'à une version au moment de sa soumission ; il n'est ensuite ni modifié ni supprimé.
 * - Peut joindre : quiconque peut soumettre le livrable (voir `canSubmit` dans deliverable-rules.ts).
 * - Le type est déduit de l'extension, jamais du navigateur ; seuls les types listés ici sont acceptés.
 * - Le plafond total reste sous le 1 Go de l'offre gratuite de Vercel Blob, qui bloque l'espace au-delà.
 */

export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_FILES_PER_SUBMISSION = 5;
export const STORAGE_QUOTA_BYTES = 800 * 1024 * 1024;
export const MAX_FILE_NAME_LENGTH = 150;

export const allowedFileTypes = [
  { extensions: ["pdf"], contentType: "application/pdf", label: "PDF" },
  { extensions: ["doc"], contentType: "application/msword", label: "Word" },
  { extensions: ["docx"], contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", label: "Word" },
  { extensions: ["xls"], contentType: "application/vnd.ms-excel", label: "Excel" },
  { extensions: ["xlsx"], contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", label: "Excel" },
  { extensions: ["ppt"], contentType: "application/vnd.ms-powerpoint", label: "PowerPoint" },
  { extensions: ["pptx"], contentType: "application/vnd.openxmlformats-officedocument.presentationml.presentation", label: "PowerPoint" },
  { extensions: ["png"], contentType: "image/png", label: "Image" },
  { extensions: ["jpg", "jpeg"], contentType: "image/jpeg", label: "Image" },
  { extensions: ["csv"], contentType: "text/csv", label: "CSV" },
  { extensions: ["txt"], contentType: "text/plain", label: "Texte" },
] as const;

/** Valeur de l'attribut `accept` du champ de fichiers. */
export const acceptAttribute = allowedFileTypes.flatMap((type) => type.extensions.map((ext) => `.${ext}`)).join(",");

export const allowedTypesText = "PDF, Word, Excel, PowerPoint, PNG, JPG, CSV ou texte";

export class FileRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FileRuleError";
  }
}

export function fileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

/** Type MIME retenu pour un nom de fichier, ou `null` si l'extension n'est pas acceptée. */
export function contentTypeForName(name: string): string | null {
  const ext = fileExtension(name);
  return allowedFileTypes.find((type) => (type.extensions as readonly string[]).includes(ext))?.contentType ?? null;
}

export function fileTypeLabel(contentType: string): string {
  return allowedFileTypes.find((type) => type.contentType === contentType)?.label ?? "Fichier";
}

/** Types affichés dans le navigateur plutôt que téléchargés. */
export function opensInBrowser(contentType: string): boolean {
  return contentType === "application/pdf" || contentType.startsWith("image/") || contentType === "text/plain";
}

/** Nom affiché : caractères de contrôle et séparateurs de chemin retirés, longueur bornée, extension conservée. */
export function cleanDisplayName(raw: string): string {
  const base = raw.split(/[\\/]/).pop() ?? "";
  const text = base.replace(/[\u0000-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim();
  if (text.length <= MAX_FILE_NAME_LENGTH) return text;
  const ext = fileExtension(text);
  const keep = MAX_FILE_NAME_LENGTH - (ext ? ext.length + 1 : 0);
  return ext ? `${text.slice(0, keep)}.${ext}` : text.slice(0, MAX_FILE_NAME_LENGTH);
}

/** Nom de stockage : lettres sans accents, chiffres, tirets ; l'extension autorisée est conservée. */
export function storageFileName(displayName: string): string {
  const ext = fileExtension(displayName);
  const stem = (ext ? displayName.slice(0, -(ext.length + 1)) : displayName)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .toLowerCase();
  return `${stem || "fichier"}.${ext}`;
}

/** Dossier de stockage des fichiers d'un livrable. */
export function deliverableFilePrefix(deliverableId: string): string {
  return `livrables/${deliverableId}/`;
}

/** Dossier de stockage des documents du projet. */
export function documentFilePrefix(projectId: string): string {
  return `documents/${projectId}/`;
}

/** Dossiers racines du stockage (pour le nettoyage des fichiers abandonnés). */
export const storageRootPrefixes = ["livrables/", "documents/"] as const;

/** Destination d'un envoi : la prochaine version d'un livrable, ou l'espace Documents. */
export type UploadTarget = { kind: "deliverable"; deliverableId: string } | { kind: "document" };

/** Le chemin est-il un fichier direct du dossier, sans détour ? */
export function isPathInFolder(pathname: string, prefix: string): boolean {
  if (!pathname.startsWith(prefix)) return false;
  const rest = pathname.slice(prefix.length);
  return rest.length > 0 && !rest.includes("/") && !rest.includes("..") && rest !== ".";
}

/** Vérifie la taille d'un fichier. */
export function assertFileSize(size: number) {
  if (!Number.isFinite(size) || size <= 0) throw new FileRuleError("Le fichier est vide.");
  if (size > MAX_FILE_BYTES) throw new FileRuleError(`Un fichier ne doit pas dépasser ${formatBytes(MAX_FILE_BYTES)}.`);
}

/** Vérifie que l'espace total reste sous le plafond après l'ajout. */
export function assertQuota(usedBytes: number, incomingBytes: number) {
  if (usedBytes + incomingBytes > STORAGE_QUOTA_BYTES) {
    throw new FileRuleError(
      `L’espace de fichiers du projet est presque plein (${formatBytes(usedBytes)} utilisés sur ${formatBytes(STORAGE_QUOTA_BYTES)}). Joignez un lien externe à la place.`,
    );
  }
}

/** Taille lisible en français : « 842 Ko », « 1,4 Mo ». */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024).toLocaleString("fr-FR")} Ko`;
  const mb = bytes / (1024 * 1024);
  return `${mb.toLocaleString("fr-FR", { maximumFractionDigits: mb < 10 ? 1 : 0 })} Mo`;
}
