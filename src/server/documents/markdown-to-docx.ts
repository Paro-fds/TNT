/**
 * Conversion des documents Markdown du projet (docs/) en fichiers Word.
 *
 * Couvre le Markdown employé dans docs/10–12 : titres, paragraphes, gras, italique, code, liens,
 * listes (puces, numérotées, cases à cocher), citations, tableaux (dont matrices 2 × 2),
 * diagrammes Mermaid `flowchart` (rendus en tableaux Word) et formules LaTeX simples.
 * Module pur, sans dépendance à Next.js : utilisé par la route de téléchargement et par
 * `npm run docs:docx`.
 */
import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Footer,
  Header,
  HeadingLevel,
  LevelFormat,
  Packer,
  PageBreak,
  PageNumber,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableOfContents,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
  type IBorderOptions,
  type ParagraphChild,
} from "docx";

const NAVY = "142445";
const TEAL = "0E8C8C";
const GREY = "5B6678";
const TEAL_LIGHT = "E3F4F4";
const ROW_ALT = "F4F6FA";
const BORDER = "C9D1DE";
const NODE_BORDER = "8A97AB";
const FONT = "Calibri";
const MATH_FONT = "Cambria Math";
const HEADER_TEXT = "Projet de fin d’études TNT · Génie Électronique · UEH";

// A4 en twips (1 cm = 567).
const A4 = { width: 11906, height: 16838 };
const PORTRAIT_MARGIN = 1247; // 2,2 cm
const LANDSCAPE_MARGIN = 1134; // 2,0 cm
const PORTRAIT_WIDTH = A4.width - 2 * PORTRAIT_MARGIN;
const LANDSCAPE_WIDTH = A4.height - 2 * LANDSCAPE_MARGIN;

type Block = Paragraph | Table | TableOfContents;
type RunStyle = { bold?: boolean; italics?: boolean; size?: number; color?: string; font?: string };

// ------------------------------------------------------------------ texte en ligne

// Groupes : 1 gras, 2-3 lien (texte, url), 4 code, 5 italique.
const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\*([^*]+)\*/g;

function run(text: string, style: RunStyle = {}) {
  return new TextRun({
    text,
    bold: style.bold,
    italics: style.italics,
    size: style.size,
    color: style.color,
    font: style.font,
  });
}

export function inline(text: string, style: RunStyle = {}): ParagraphChild[] {
  const out: ParagraphChild[] = [];
  let pos = 0;
  for (const m of text.matchAll(INLINE)) {
    const [whole, bold, linkText, linkUrl, code, ital] = m;
    const index = m.index ?? 0;
    if (index > pos) out.push(run(text.slice(pos, index), style));
    if (bold !== undefined) out.push(...inline(bold, { ...style, bold: true }));
    else if (ital !== undefined) out.push(...inline(ital, { ...style, italics: true }));
    else if (code !== undefined) out.push(run(code, { ...style, font: "Consolas" }));
    else if (linkUrl.startsWith("http")) {
      out.push(new ExternalHyperlink({
        link: linkUrl,
        children: [new TextRun({ text: linkText, style: "Hyperlink", bold: style.bold, italics: style.italics, size: style.size })],
      }));
    } else {
      // Lien vers un autre document du dépôt : texte seul.
      out.push(run(linkText, { ...style, italics: true }));
    }
    pos = index + whole.length;
  }
  if (pos < text.length) out.push(run(text.slice(pos), style));
  return out;
}

function textLength(s: string) {
  return s.replace(/\]\([^)]+\)|[*`[]/g, "").length;
}

// ------------------------------------------------------------------ tableaux

const thin = (color = BORDER, size = 4): IBorderOptions => ({ style: BorderStyle.SINGLE, size, color });
const allBorders = (b: IBorderOptions) => ({ top: b, bottom: b, left: b, right: b });
const CELL_MARGINS = { top: 60, bottom: 60, left: 90, right: 90 };

function columnWidths(rows: string[][], total: number): number[] {
  const n = rows[0].length;
  const weights = Array.from({ length: n }, (_, c) => {
    const lengths = rows.map((r) => textLength(r[c] ?? "")).sort((a, b) => a - b);
    const typical = lengths[Math.floor(lengths.length * 0.8)] ?? 4;
    return Math.min(Math.max(typical, 6), 120) ** 0.75;
  });
  const sum = weights.reduce((a, b) => a + b, 0);
  const widths = weights.map((w) => Math.floor((total * w) / sum));
  widths[n - 1] += total - widths.reduce((a, b) => a + b, 0);
  return widths;
}

function cellParagraph(children: ParagraphChild[], alignment?: (typeof AlignmentType)[keyof typeof AlignmentType]) {
  return new Paragraph({ children, alignment, spacing: { after: 0, line: 252 } });
}

function markdownTable(rows: string[][], width: number): Table {
  const n = rows[0].length;
  const matrix = rows[0][0].trim() === ""; // matrice 2 × 2 : coin vide, 1re colonne = libellés
  const size = n >= 4 ? 18 : 19;
  const widths = matrix
    ? [Math.floor(width * 0.18), ...Array(n - 1).fill(Math.floor((width * 0.82) / (n - 1)))]
    : columnWidths(rows, width);
  return new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    layout: TableLayoutType.FIXED,
    alignment: AlignmentType.CENTER,
    borders: { ...allBorders(thin()), insideHorizontal: thin(), insideVertical: thin() },
    margins: CELL_MARGINS,
    rows: rows.map((row, i) => new TableRow({
      tableHeader: i === 0,
      cantSplit: true,
      children: widths.map((w, j) => {
        const value = (row[j] ?? "").trim();
        const fill = i === 0 ? NAVY : matrix && j === 0 ? TEAL_LIGHT : matrix || i % 2 === 0 ? ROW_ALT : undefined;
        return new TableCell({
          width: { size: w, type: WidthType.DXA },
          verticalAlign: matrix ? VerticalAlign.CENTER : VerticalAlign.TOP,
          shading: fill ? { fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
          children: [cellParagraph(i === 0 ? inline(value, { bold: true, size, color: "FFFFFF" }) : inline(value, { size }))],
        });
      }),
    })),
  });
}

function spacer() {
  return new Paragraph({ spacing: { after: 80, line: 200 }, children: [] });
}

// ------------------------------------------------------------------ Mermaid

type Edge = { from: string; to: string; dashed: boolean; label?: string };
type Graph = { nodes: Map<string, string>; edges: Edge[]; highlighted: Set<string> };

const NODE = /([A-Za-z0-9_]+)\["(.*?)"\]/g;
const EDGE = /^(\w+)(?:\[".*?"\])?\s*(-->|-\.->|--\s*"([^"]*)"\s*-->)\s*(\w+)(?:\[".*?"\])?$/;

export function parseMermaid(lines: string[]): Graph {
  const nodes = new Map<string, string>();
  const edges: Edge[] = [];
  const thickClasses = new Set<string>();
  const highlighted = new Set<string>();
  for (const raw of lines) {
    const s = raw.trim();
    if (s.startsWith("flowchart")) continue;
    if (s.startsWith("classDef")) {
      if (s.includes("stroke-width:3px")) thickClasses.add(s.split(/\s+/)[1]);
      continue;
    }
    if (s.startsWith("class ")) {
      const [, ids, name] = s.split(/\s+/);
      if (thickClasses.has(name)) ids.split(",").forEach((id) => highlighted.add(id));
      continue;
    }
    for (const m of s.matchAll(NODE)) nodes.set(m[1], m[2]);
    const e = EDGE.exec(s);
    if (e) edges.push({ from: e[1], to: e[4], dashed: e[2] === "-.->", label: e[3] });
  }
  return { nodes, edges, highlighted };
}

function labelLines(label: string) {
  return label.replace(/<\/?b>/g, "**").split(/<br\s*\/?>/).map((l) => l.trim()).filter(Boolean);
}

function nodeCell(label: string, emphasis: boolean, width: number) {
  const lines = labelLines(label);
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    shading: { fill: emphasis ? TEAL_LIGHT : "FFFFFF", type: ShadingType.CLEAR, color: "auto" },
    borders: allBorders(emphasis ? thin(NAVY, 18) : thin(NODE_BORDER, 6)),
    children: lines.map((line) => new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 20, line: 240 },
      children: inline(line, { size: 18, bold: emphasis && lines.length === 1 }),
    })),
  });
}

const noBorders = allBorders({ style: BorderStyle.NONE, size: 0, color: "FFFFFF" });

function renderTree(root: string, children: string[], g: Graph, width: number): Block[] {
  const n = children.length;
  const col = Math.floor(width / n);
  const widths = Array(n).fill(col);
  return [new Table({
    width: { size: col * n, type: WidthType.DXA },
    columnWidths: widths,
    layout: TableLayoutType.FIXED,
    alignment: AlignmentType.CENTER,
    borders: { ...noBorders, insideHorizontal: noBorders.top, insideVertical: noBorders.top },
    margins: { top: 80, bottom: 80, left: 80, right: 80 },
    rows: [
      new TableRow({
        children: [new TableCell({
          columnSpan: n,
          width: { size: col * n, type: WidthType.DXA },
          shading: { fill: NAVY, type: ShadingType.CLEAR, color: "auto" },
          children: [cellParagraph(inline(g.nodes.get(root) ?? root, { bold: true, size: 22, color: "FFFFFF" }), AlignmentType.CENTER)],
        })],
      }),
      new TableRow({
        children: widths.map((w) => new TableCell({
          width: { size: w, type: WidthType.DXA },
          children: [cellParagraph([run("▼", { size: 16, color: TEAL })], AlignmentType.CENTER)],
        })),
      }),
      new TableRow({
        cantSplit: true,
        children: children.map((child) => {
          const emphasis = g.highlighted.has(child);
          const [first, ...rest] = labelLines(g.nodes.get(child) ?? child);
          return new TableCell({
            width: { size: col, type: WidthType.DXA },
            shading: { fill: emphasis ? TEAL_LIGHT : ROW_ALT, type: ShadingType.CLEAR, color: "auto" },
            borders: allBorders(emphasis ? thin(NAVY, 18) : thin(NODE_BORDER, 6)),
            children: [
              new Paragraph({ spacing: { after: 80 }, children: inline(first, { size: 19, color: NAVY }) }),
              ...rest.map((line) => new Paragraph({ spacing: { after: 40, line: 240 }, children: inline(line, { size: 17 }) })),
            ],
          });
        }),
      }),
    ],
  }), spacer()];
}

function renderChain(chain: string[], g: Graph, width: number): Block[] {
  const w = Math.floor(width * 0.62);
  const rows: TableRow[] = [];
  chain.forEach((id, i) => {
    rows.push(new TableRow({ cantSplit: true, children: [nodeCell(g.nodes.get(id) ?? id, g.highlighted.has(id), w)] }));
    if (i < chain.length - 1) {
      const edge = g.edges.find((e) => e.from === id && e.to === chain[i + 1]);
      rows.push(new TableRow({
        children: [new TableCell({
          width: { size: w, type: WidthType.DXA },
          borders: noBorders,
          children: [cellParagraph([
            run(edge?.dashed ? "┊" : "▼", { size: 18, color: TEAL }),
            ...(edge?.label ? [run(`  ${edge.label}`, { size: 17, italics: true, color: GREY })] : []),
          ], AlignmentType.CENTER)],
        })],
      }));
    }
  });
  return [new Table({
    width: { size: w, type: WidthType.DXA },
    columnWidths: [w],
    layout: TableLayoutType.FIXED,
    alignment: AlignmentType.CENTER,
    borders: { ...noBorders, insideHorizontal: noBorders.top, insideVertical: noBorders.top },
    margins: { top: 70, bottom: 70, left: 120, right: 120 },
    rows,
  }), spacer()];
}

function renderEdgeTable(edges: Edge[], g: Graph, width: number): Block[] {
  const short = (id: string) => labelLines(g.nodes.get(id) ?? id).join(" — ").replace(/\*\*/g, "");
  const rows = [["Prérequis ou apport", "Lot concerné", "Nature du lien"]];
  for (const e of edges) {
    const nature = e.dashed ? "Alimente la décision (pointillés)" : "Doit être fini avant";
    rows.push([short(e.from), short(e.to), e.label ? `${nature} : ${e.label}` : nature]);
  }
  return [markdownTable(rows, width), spacer()];
}

function subtitle(text: string) {
  return new Paragraph({ keepNext: true, spacing: { after: 80 }, children: [run(text, { bold: true, size: 19, color: NAVY })] });
}

/** Une racine dont partent toutes les flèches (ex. WBS) : rendue en arborescence large. */
export function isWideTree(g: Graph) {
  const sources = new Set(g.edges.map((e) => e.from));
  return sources.size === 1 && g.edges.length > 4;
}

function renderMermaid(g: Graph, width: number): Block[] {
  const targets = new Set(g.edges.map((e) => e.to));
  const sources = new Set(g.edges.map((e) => e.from));
  const roots = [...g.nodes.keys()].filter((id) => !targets.has(id));
  if (roots.length === 1 && sources.size === 1 && sources.has(roots[0])) {
    return renderTree(roots[0], g.edges.map((e) => e.to), g, width);
  }
  const succ = new Map<string, string[]>();
  const predCount = new Map<string, number>();
  for (const e of g.edges) {
    succ.set(e.from, [...(succ.get(e.from) ?? []), e.to]);
    predCount.set(e.to, (predCount.get(e.to) ?? 0) + 1);
  }
  const simple = [...succ.values()].every((v) => v.length <= 1) && [...predCount.values()].every((c) => c <= 1);
  if (roots.length === 1 && simple) {
    const chain = [roots[0]];
    while (succ.has(chain[chain.length - 1])) chain.push(succ.get(chain[chain.length - 1])![0]);
    return renderChain(chain, g, width);
  }
  // Graphe général : chemin mis en évidence, puis les autres liens en tableau.
  const chainEdges = g.edges.filter((e) => g.highlighted.has(e.from) && g.highlighted.has(e.to));
  const starts = chainEdges.filter((e) => !chainEdges.some((o) => o.to === e.from)).map((e) => e.from);
  if (starts.length === 1) {
    const next = new Map(chainEdges.map((e) => [e.from, e.to]));
    const chain = [starts[0]];
    while (next.has(chain[chain.length - 1])) chain.push(next.get(chain[chain.length - 1])!);
    const rest = g.edges.filter((e) => !chainEdges.includes(e));
    return [
      subtitle("Chemin mis en évidence"),
      ...renderChain(chain, g, width),
      subtitle("Liens qui alimentent ce chemin"),
      ...renderEdgeTable(rest, g, width),
    ];
  }
  return renderEdgeTable(g.edges, g, width);
}

// ------------------------------------------------------------------ formules LaTeX simples

type MathPart = { text: string; mode: "" | "sub" | "sup" | "note" };
const SYMBOLS: Record<string, string> = { "\\times": "×", "\\sum": "Σ", "\\left": "", "\\right": "", "\\cdot": "·" };

function readGroup(s: string, i: number): [string, number] {
  if (s[i] === "{") {
    let depth = 1;
    let j = i + 1;
    while (j < s.length && depth) {
      if (s[j] === "{") depth++;
      else if (s[j] === "}") depth--;
      j++;
    }
    return [s.slice(i + 1, j - 1), j];
  }
  const cmd = /^\\[A-Za-z]+/.exec(s.slice(i));
  if (cmd) return [cmd[0], i + cmd[0].length];
  return [s.slice(i, i + 1), i + 1];
}

function latexParts(s: string, out: MathPart[], mode: MathPart["mode"] = ""): void {
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === "_" || ch === "^") {
      const [group, j] = readGroup(s, i + 1);
      latexParts(group, out, ch === "_" ? "sub" : "sup");
      i = j;
    } else if (ch === "\\") {
      if (s[i + 1] === "," || s[i + 1] === " ") {
        out.push({ text: " ", mode });
        i += 2;
        continue;
      }
      const cmd = /^\\[A-Za-z]+/.exec(s.slice(i))![0];
      i += cmd.length;
      if (cmd === "\\text") {
        const [group, j] = readGroup(s, i);
        out.push({ text: group, mode });
        i = j;
      } else if (cmd === "\\underbrace") {
        const [body, j] = readGroup(s, i);
        i = j;
        let note = "";
        if (s[i] === "_") {
          [note, i] = readGroup(s, i + 1);
          note = note.replace(/\\text\{(.*?)\}/g, "$1");
        }
        out.push({ text: "[", mode });
        latexParts(body, out, mode);
        out.push({ text: "]", mode });
        if (note) out.push({ text: ` ${note}`, mode: "note" });
      } else {
        out.push({ text: SYMBOLS[cmd] ?? cmd.slice(1), mode });
      }
    } else if (ch === "{" || ch === "}") {
      i++;
    } else if (ch === " ") {
      if (out.length && !out[out.length - 1].text.endsWith(" ")) out.push({ text: " ", mode });
      i++;
    } else {
      out.push({ text: ch, mode });
      i++;
    }
  }
}

function formula(latex: string): Paragraph {
  const parts: MathPart[] = [];
  latexParts(latex.trim(), parts);
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 160 },
    indent: { left: 283, right: 283 },
    children: parts.map(({ text, mode }) => mode === "note"
      ? new TextRun({ text, font: FONT, size: 16, italics: true, color: TEAL })
      : new TextRun({
          text,
          font: MATH_FONT,
          size: 22,
          subScript: mode === "sub",
          superScript: mode === "sup",
          italics: mode === "" && /^[A-Za-z]$/.test(text),
        })),
  });
}

// ------------------------------------------------------------------ document

function headerFooter(shortTitle: string) {
  return {
    headers: {
      default: new Header({
        children: [new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER, space: 4 } },
          children: [run(HEADER_TEXT, { size: 16, color: GREY })],
        })],
      }),
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [
            run(`${shortTitle} · page `, { size: 16, color: GREY }),
            new TextRun({ children: [PageNumber.CURRENT], size: 16, color: GREY }),
          ],
        })],
      }),
    },
  };
}

function pageProperties(landscape: boolean) {
  const margin = landscape ? LANDSCAPE_MARGIN : PORTRAIT_MARGIN;
  return {
    page: {
      // docx inverse largeur et hauteur en paysage : on donne toujours les dimensions portrait.
      size: { width: A4.width, height: A4.height, orientation: landscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT },
      margin: { top: 1247, bottom: 1134, left: margin, right: margin, header: 567, footer: 567 },
    },
  };
}

const isTableRow = (l: string) => l.trim().startsWith("|") && l.trim().endsWith("|");
const splitRow = (l: string) => l.trim().slice(1, -1).split("|").map((c) => c.trim());
const isCaption = (t: string) => /^\*[^*].*[^*]\*$/.test(t);

export type ConvertedDocument = { title: string; buffer: Buffer };

export async function markdownToDocx(markdown: string): Promise<ConvertedDocument> {
  const lines = markdown.split(/\r?\n/);
  const title = lines.find((l) => l.startsWith("# "))?.slice(2).trim() ?? "Document";
  const shortTitle = title.split(" — ")[0];
  const hasParts = lines.filter((l) => l.startsWith("# ")).length > 1;
  const manySections = lines.filter((l) => l.startsWith("## ")).length >= 5;

  const sections: { landscape: boolean; children: Block[] }[] = [{ landscape: false, children: [] }];
  const current = () => sections[sections.length - 1];
  const width = () => (current().landscape ? LANDSCAPE_WIDTH : PORTRAIT_WIDTH);
  const add = (...blocks: Block[]) => current().children.push(...blocks);
  const switchTo = (landscape: boolean) => {
    if (current().landscape === landscape) return;
    if (current().children.length === 0) current().landscape = landscape;
    else sections.push({ landscape, children: [] });
  };

  let numberedList = 0;
  let inOrderedList = false;
  let titleDone = false;
  const para: string[] = [];

  const flush = () => {
    if (!para.length) return;
    const text = para.join(" ");
    para.length = 0;
    if (isCaption(text)) add(new Paragraph({ style: "Caption", alignment: AlignmentType.CENTER, children: inline(text.slice(1, -1)) }));
    else add(new Paragraph({ children: inline(text) }));
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();
    const listMatch = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(line);
    if (!listMatch || !/^\d/.test(listMatch[2])) inOrderedList = false;

    if (!t) {
      flush();
      i++;
      continue;
    }

    if (t.startsWith("#")) {
      flush();
      const level = t.length - t.replace(/^#+/, "").length;
      const text = t.slice(level).trim();
      if (level === 1 && !titleDone) {
        titleDone = true;
        add(new Paragraph({
          heading: HeadingLevel.TITLE,
          border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: TEAL, space: 6 } },
          children: inline(text),
        }));
        let j = i + 1;
        while (j < lines.length && !lines[j].trim()) j++;
        if (lines[j]?.startsWith("Version")) {
          add(new Paragraph({ children: inline(lines[j].trim(), { size: 19, color: GREY }) }));
          i = j;
        }
        if (manySections) {
          add(new Paragraph({ spacing: { before: 160 }, children: [run("Sommaire", { bold: true, size: 22, color: NAVY })] }));
          add(new TableOfContents("Sommaire", { hyperlink: true, headingStyleRange: "1-3" }));
        }
      } else if (level === 1) {
        switchTo(false);
        add(new Paragraph({ children: [new PageBreak()] }), new Paragraph({ heading: HeadingLevel.HEADING_1, children: inline(text) }));
      } else {
        const effective = Math.min(level - (hasParts ? 0 : 1), 3);
        const heading = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3][effective - 1];
        add(new Paragraph({ heading, children: inline(text) }));
      }
      i++;
      continue;
    }

    if (t.startsWith("```")) {
      flush();
      const kind = t.slice(3).trim();
      const block: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) block.push(lines[i++]);
      i++;
      if (kind === "mermaid") {
        const graph = parseMermaid(block);
        const wide = isWideTree(graph);
        if (wide) switchTo(true);
        add(...renderMermaid(graph, width()));
        if (wide) {
          // La légende reste avec le diagramme, sur la page à l'italienne.
          while (i < lines.length && !lines[i].trim()) i++;
          if (i < lines.length && isCaption(lines[i].trim())) {
            para.push(lines[i].trim());
            flush();
            i++;
          }
          switchTo(false);
        }
      } else if (kind === "math") {
        add(formula(block.join(" ")));
      } else {
        for (const code of block) add(new Paragraph({ children: [run(code, { font: "Consolas", size: 18 })] }));
      }
      continue;
    }

    if (isTableRow(t)) {
      flush();
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) {
        const cells = splitRow(lines[i]);
        if (!cells.every((c) => /^:?-{3,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      const wide = rows[0].length >= 6;
      if (wide) switchTo(true);
      add(markdownTable(rows, width()), spacer());
      if (wide) switchTo(false);
      continue;
    }

    if (t.startsWith(">")) {
      flush();
      const quote: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) quote.push(lines[i++].trim().replace(/^>\s*/, ""));
      add(new Paragraph({
        indent: { left: 340 },
        border: { left: { style: BorderStyle.SINGLE, size: 18, color: TEAL, space: 8 } },
        children: inline(quote.join(" "), { italics: true, size: 19, color: GREY }),
      }));
      continue;
    }

    if (listMatch) {
      flush();
      const ordered = /^\d/.test(listMatch[2]);
      const text = listMatch[3];
      const box = /^\[( |x)\]\s+(.*)$/.exec(text);
      if (box) {
        add(new Paragraph({
          indent: { left: 340, hanging: 340 },
          spacing: { after: 60 },
          children: [run(`${box[1] === "x" ? "☑" : "☐"}  `, { size: 22, color: TEAL }), ...inline(box[2])],
        }));
      } else if (ordered) {
        if (!inOrderedList) numberedList++;
        inOrderedList = true;
        add(new Paragraph({ numbering: { reference: "numbers", level: 0, instance: numberedList }, spacing: { after: 60 }, children: inline(text) }));
      } else {
        add(new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { after: 60 }, children: inline(text) }));
      }
      i++;
      continue;
    }

    para.push(t);
    i++;
  }
  flush();

  const heading = (size: number, color: string, before: number, after: number) => ({
    run: { font: FONT, size, bold: true, color },
    paragraph: { spacing: { before, after }, keepNext: true, keepLines: true },
  });

  const doc = new Document({
    title,
    creator: "Suivi PFE TNT",
    features: { updateFields: true },
    styles: {
      default: {
        document: { run: { font: FONT, size: 21, language: { value: "fr-FR" } }, paragraph: { spacing: { after: 120, line: 276 } } },
        title: heading(44, NAVY, 0, 80),
        heading1: heading(34, NAVY, 360, 160),
        heading2: heading(28, NAVY, 320, 120),
        heading3: heading(24, TEAL, 240, 80),
      },
      paragraphStyles: [{
        id: "Caption",
        name: "Caption",
        basedOn: "Normal",
        next: "Normal",
        run: { font: FONT, size: 18, italics: true, color: GREY },
        paragraph: { spacing: { before: 80, after: 200 } },
      }],
    },
    numbering: {
      config: [
        {
          reference: "bullets",
          levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 260 } } } }],
        },
        {
          reference: "numbers",
          levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 300 } } } }],
        },
      ],
    },
    sections: sections.map((s) => ({ properties: pageProperties(s.landscape), ...headerFooter(shortTitle), children: s.children })),
  });

  return { title, buffer: await Packer.toBuffer(doc) };
}
