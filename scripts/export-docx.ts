/**
 * Exporte des documents Markdown de docs/ en Word, avec le même convertisseur que l'application.
 *
 *   npm run docs:docx                              # docs/10 à 12 -> exports/docx/
 *   npm run docs:docx -- docs/05-calendrier-projet.md
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { wordDocuments } from "../src/server/documents/catalog";
import { markdownToDocx } from "../src/server/documents/markdown-to-docx";

const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "exports", "docx");

async function main() {
  const args = process.argv.slice(2);
  const sources = args.length ? args : Object.values(wordDocuments).map((d) => path.join("docs", d.source));
  await mkdir(outDir, { recursive: true });
  for (const source of sources) {
    const file = path.resolve(root, source);
    const { buffer } = await markdownToDocx(await readFile(file, "utf8"));
    const out = path.join(outDir, `${path.basename(file, ".md")}.docx`);
    await writeFile(out, buffer);
    console.log(`${path.relative(root, file)} -> ${path.relative(root, out)}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
