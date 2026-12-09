/**
 * Adaptateur de stockage : seul module qui parle à Vercel Blob (espace privé).
 * Identifiant lu dans BLOB_READ_WRITE_TOKEN (variable ajoutée en reliant l'espace Blob au projet Vercel).
 */
import { del, head, issueSignedToken, list, presignUrl } from "@vercel/blob";
import { generateClientTokenFromReadWriteToken } from "@vercel/blob/client";

export class StorageUnavailableError extends Error {
  constructor() {
    super("Le dépôt de fichiers n’est pas encore configuré (espace Vercel Blob absent). Utilisez un lien externe.");
    this.name = "StorageUnavailableError";
  }
}

export function isStorageConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function assertStorageConfigured() {
  if (!isStorageConfigured()) throw new StorageUnavailableError();
}

export type StoredFileInfo = { pathname: string; size: number; contentType: string; uploadedAt: Date };

/** Métadonnées réelles d'un fichier stocké, ou `null` s'il n'existe pas. */
export async function statStoredFile(pathname: string): Promise<StoredFileInfo | null> {
  assertStorageConfigured();
  try {
    const info = await head(pathname);
    return { pathname: info.pathname, size: info.size, contentType: info.contentType, uploadedAt: info.uploadedAt };
  } catch (error) {
    if (error instanceof Error && error.name === "BlobNotFoundError") return null;
    throw error;
  }
}

/**
 * Jeton d'envoi à usage du navigateur, limité à un chemin, un type et une taille, valable dix minutes.
 * Le navigateur envoie le fichier directement au stockage (pas de limite de 4,5 Mo des fonctions).
 */
export async function createUploadToken(grant: { pathname: string; contentType: string; maximumSizeInBytes: number }): Promise<string> {
  assertStorageConfigured();
  return generateClientTokenFromReadWriteToken({
    pathname: grant.pathname,
    allowedContentTypes: [grant.contentType],
    maximumSizeInBytes: grant.maximumSizeInBytes,
    addRandomSuffix: true,
    allowOverwrite: false,
    validUntil: Date.now() + 10 * 60 * 1000,
  });
}

/** URL signée de lecture, valable quelques minutes : le fichier ne transite pas par l'application. */
export async function signedReadUrl(pathname: string, validForMs = 5 * 60 * 1000): Promise<string> {
  assertStorageConfigured();
  const validUntil = Date.now() + validForMs;
  const token = await issueSignedToken({ pathname, operations: ["get"], validUntil });
  const { presignedUrl } = await presignUrl(token, { operation: "get", pathname, access: "private", validUntil });
  return presignedUrl;
}

export async function listStoredFiles(prefix: string): Promise<StoredFileInfo[]> {
  assertStorageConfigured();
  const files: StoredFileInfo[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    for (const blob of page.blobs) files.push({ pathname: blob.pathname, size: blob.size, contentType: "", uploadedAt: blob.uploadedAt });
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return files;
}

export async function deleteStoredFiles(pathnames: string[]): Promise<void> {
  assertStorageConfigured();
  if (pathnames.length) await del(pathnames);
}
