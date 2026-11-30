/**
 * Terminal fonts. Bundled ones come from @fontsource (OFL, latin subset,
 * regular + bold) so they work offline and under our CSP (no font CDNs).
 * System ones are only offered when they're actually installed.
 */
import "@fontsource/fira-code/latin-400.css";
import "@fontsource/fira-code/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "@fontsource/cascadia-code/latin-400.css";
import "@fontsource/cascadia-code/latin-700.css";
import "@fontsource/victor-mono/latin-400.css";
import "@fontsource/victor-mono/latin-700.css";
import "@fontsource/monaspace-neon/latin-400.css";
import "@fontsource/monaspace-neon/latin-700.css";
import "@fontsource/source-code-pro/latin-400.css";
import "@fontsource/source-code-pro/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-700.css";
import "@fontsource/geist-mono/latin-400.css";
import "@fontsource/geist-mono/latin-700.css";
import "@fontsource/commit-mono/latin-400.css";
import "@fontsource/commit-mono/latin-700.css";
import "@fontsource/roboto-mono/latin-400.css";
import "@fontsource/roboto-mono/latin-700.css";
import "@fontsource/intel-one-mono/latin-400.css";
import "@fontsource/intel-one-mono/latin-700.css";

export interface FontOption {
  /** CSS font-family value stored in prefs. */
  family: string;
  name: string;
  /** The font has programming ligatures (verified `calt` ligatures). */
  ligatures: boolean;
  source: "bundled" | "system";
}

// ui-monospace = SF Mono in WebKit even when SF Mono isn't installed system-wide.
const FALLBACK = `ui-monospace, "SF Mono", Menlo, monospace`;
const stack = (name: string) => `"${name}", ${FALLBACK}`;

export const BUNDLED: FontOption[] = [
  { family: stack("JetBrains Mono"), name: "JetBrains Mono", ligatures: true, source: "bundled" },
  { family: stack("Fira Code"), name: "Fira Code", ligatures: true, source: "bundled" },
  { family: stack("Cascadia Code"), name: "Cascadia Code", ligatures: true, source: "bundled" },
  { family: stack("Monaspace Neon"), name: "Monaspace Neon", ligatures: true, source: "bundled" },
  { family: stack("Victor Mono"), name: "Victor Mono", ligatures: true, source: "bundled" },
  { family: stack("Geist Mono"), name: "Geist Mono", ligatures: false, source: "bundled" },
  { family: stack("Commit Mono"), name: "Commit Mono", ligatures: false, source: "bundled" },
  { family: stack("IBM Plex Mono"), name: "IBM Plex Mono", ligatures: false, source: "bundled" },
  { family: stack("Source Code Pro"), name: "Source Code Pro", ligatures: false, source: "bundled" },
  { family: stack("Roboto Mono"), name: "Roboto Mono", ligatures: false, source: "bundled" },
  { family: stack("Intel One Mono"), name: "Intel One Mono", ligatures: false, source: "bundled" },
];

/** Popular terminal fonts people install themselves (Nerd Fonts included). */
const SYSTEM_CANDIDATES: [string, boolean][] = [
  ["Menlo", false],
  ["Monaco", false],
  ["Hack", false],
  ["MesloLGS NF", false],
  ["MesloLGS Nerd Font", false],
  ["FiraCode Nerd Font", true],
  ["FiraCode Nerd Font Mono", true],
  ["JetBrainsMono Nerd Font", true],
  ["JetBrainsMono Nerd Font Mono", true],
  ["Hack Nerd Font", false],
  ["CaskaydiaCove Nerd Font", true],
  ["Iosevka", true],
  ["Iosevka Term", true],
  ["Hasklig", true],
  ["Monaspace Argon", true],
  ["Monaspace Krypton", true],
  ["Monaspace Radon", true],
  ["Monaspace Xenon", true],
  ["Operator Mono", false],
  ["Dank Mono", true],
  ["Input Mono", false],
  ["Anonymous Pro", false],
  ["Ubuntu Mono", false],
  ["PT Mono", false],
  ["Andale Mono", false],
  ["Courier New", false],
];

/**
 * Is a font installed? Compare text widths against two different generic
 * fallbacks: an installed font renders the same width in both stacks.
 */
function installed(name: string): boolean {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return false;
  const sample = "mmmmmmmmmmlli1|WW@@00";
  const width = (stackCss: string) => {
    ctx.font = `32px ${stackCss}`;
    return ctx.measureText(sample).width;
  };
  const a = width(`"${name}", monospace`);
  const b = width(`"${name}", serif`);
  return a === b && a !== width("monospace");
}

export function detectSystemFonts(): FontOption[] {
  return SYSTEM_CANDIDATES.filter(([name]) => installed(name)).map(([name, ligatures]) => ({
    family: stack(name),
    name,
    ligatures,
    source: "system",
  }));
}

export function fontName(family: string): string {
  return family.match(/^\s*"?([^",]+)"?/)?.[1]?.trim() ?? family;
}

/** Whether ligatures should be drawn for this family (unknown fonts: try anyway). */
export function supportsLigatures(family: string): boolean {
  const name = fontName(family);
  const known = [...BUNDLED, ...SYSTEM_CANDIDATES.map(([n, l]) => ({ name: n, ligatures: l }))].find(
    (f) => f.name === name,
  );
  return known ? known.ligatures : true;
}

/**
 * Wait until the font's regular and bold faces are ready, so xterm measures
 * the right cell size (measuring a fallback font misaligns everything).
 */
export async function ensureFontLoaded(family: string, size: number): Promise<void> {
  try {
    await Promise.all([document.fonts.load(`${size}px ${family}`), document.fonts.load(`bold ${size}px ${family}`)]);
  } catch {
    /* system font or invalid name: nothing to load */
  }
}

/**
 * Programming ligatures for xterm's character joiner: these sequences are
 * drawn as one run so the font can turn them into a single glyph.
 * List from the calt set documented by Iosevka (as used by @xterm/addon-ligatures, MIT).
 */
export const LIGATURE_SEQUENCES = [
  "<--", "<---", "<<-", "<-", "->", "->>", "-->", "--->",
  "<==", "<===", "<<=", "<=", "=>", "=>>", "==>", "===>", ">=", ">>=",
  "<->", "<-->", "<--->", "<---->", "<=>", "<==>", "<===>", "<====>", "::", ":::",
  "<~~", "</", "</>", "/>", "~~>", "==", "!=", "/=", "~=", "<>", "===", "!==", "!===",
  "<:", ":=", "*=", "*+", "<*", "<*>", "*>", "<|", "<|>", "|>", "+*", "=*", "=:", ":>",
  "/*", "*/", "+++", "<!--", "<!---", "&&", "||", "..", "...", "..<", "?.", "??", "?:",
  "#{", "#[", "#(", "#?", "#!", "#:", "#=", "#_", "##", "###", "####", ";;", "//", "///",
  "<<", ">>", "<<<", ">>>", "++", "--", "-<", "-<<", ">-", ">>-", "=<<", ">>=", "|=", "|-", "-|",
  "www", "0x",
].sort((a, b) => b.length - a.length); // longest first

/** Character-joiner callback: ranges of `text` that form a ligature. */
export function ligatureRanges(text: string): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === " " || /[A-Za-z0-9]/.test(c) && c !== "w" && c !== "0") continue; // fast path
    for (const seq of LIGATURE_SEQUENCES) {
      if (text.startsWith(seq, i)) {
        out.push([i, i + seq.length]);
        i += seq.length - 1;
        break;
      }
    }
  }
  return out;
}
