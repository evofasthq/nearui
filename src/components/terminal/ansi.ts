/**
 * Minimal SGR parser for terminal output. Handles the codes real tools emit:
 * reset, bold, italic, underline, dim, standard/bright fg + bg, 256-colour
 * and truecolor sequences. Unknown or malformed sequences are dropped, never
 * shown. Links (OSC 8) and other escapes are stripped.
 */

export type AnsiSegment = {
  text: string;
  fg?: string;
  bg?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  dim?: boolean;
};

const ESC = "\u001b";

// Dark-theme palette: the repo palette hues, verified >= 4.5:1 on the dark
// terminal ground (#1c1c1e). Base (30-37) is brightened so body text passes;
// the hues stay the repo's.
const DARK_FG = ["#ff8a7a", "#5fd08f", "#ffc06a", "#4fb0fe", "#ee3e9e", "#14b3f0", "#e8e8e8", "#ffffff"];
const DARK_BRIGHT_FG = ["#ffa494", "#5fd08f", "#ffc06a", "#4cc1ff", "#f472b6", "#14b3f0", "#ffffff", "#ffffff"];
// Light-theme palette: the repo status hues verified >= 4.5:1 on white.
const LIGHT_FG = ["#c4320a", "#176f40", "#955000", "#0066cc", "#ee3e9e", "#0e7490", "#3f3f46", "#111827"];
const LIGHT_BRIGHT_FG = ["#c4320a", "#176f40", "#955000", "#0066cc", "#c2185b", "#0e7490", "#111827", "#000000"];

function paletteFor(bright: boolean): string[] {
  const dark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  return (dark ? (bright ? DARK_BRIGHT_FG : DARK_FG) : bright ? LIGHT_BRIGHT_FG : LIGHT_FG);
}

export function ansi256Color(index: number, brightFallback: string): string {
  if (index < 8) return paletteFor(false)[index] ?? brightFallback;
  if (index < 16) return paletteFor(true)[index - 8] ?? brightFallback;
  if (index < 232) {
    const n = index - 16;
    const r = Math.floor(n / 36);
    const g = Math.floor((n % 36) / 6);
    const b = n % 6;
    const step = (v: number) => (v === 0 ? 0 : 55 + v * 40);
    return rgb(step(r), step(g), step(b));
  }
  const v = 8 + (index - 232) * 10;
  return rgb(v, v, v);
}

function rgb(r: number, g: number, b: number): string {
  return `rgb(${r}, ${g}, ${b})`;
}

type Style = {
  fg?: string;
  bg?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  dim?: boolean;
};

const RESET: Style = {};

function applyCodes(style: Style, codes: number[]): Style {
  const next: Style = { ...style };
  for (let i = 0; i < codes.length; i++) {
    const code = codes[i]!;
    if (code === 0) Object.assign(next, RESET);
    else if (code === 1) next.bold = true;
    else if (code === 2) next.dim = true;
    else if (code === 3) next.italic = true;
    else if (code === 4) next.underline = true;
    else if (code === 22) {
      next.bold = false;
      next.dim = false;
    } else if (code === 23) next.italic = false;
    else if (code === 24) next.underline = false;
    else if (code === 39) next.fg = undefined;
    else if (code === 49) next.bg = undefined;
    else if (code >= 30 && code <= 37) next.fg = paletteFor(false)[code - 30];
    else if (code >= 40 && code <= 47) next.bg = paletteFor(false)[code - 40];
    else if (code >= 90 && code <= 97) next.fg = paletteFor(true)[code - 90];
    else if (code >= 100 && code <= 107) next.bg = paletteFor(true)[code - 100];
    else if (code === 38 || code === 48) {
      const isFg = code === 38;
      const mode = codes[i + 1];
      if (mode === 5 && codes[i + 2] !== undefined) {
        const c = ansi256Color(codes[i + 2]!, isFg ? (next.fg ?? "") : (next.bg ?? ""));
        if (isFg) next.fg = c;
        else next.bg = c;
        i += 2;
      } else if (mode === 2 && codes[i + 2] !== undefined && codes[i + 3] !== undefined && codes[i + 4] !== undefined) {
        const c = rgb(codes[i + 2]!, codes[i + 3]!, codes[i + 4]!);
        if (isFg) next.fg = c;
        else next.bg = c;
        i += 4;
      }
    }
  }
  // Strip falsey flags so segment equality stays cheap.
  if (!next.bold) delete next.bold;
  if (!next.dim) delete next.dim;
  if (!next.italic) delete next.italic;
  if (!next.underline) delete next.underline;
  if (!next.fg) delete next.fg;
  if (!next.bg) delete next.bg;
  return next;
}

/** Parse raw output into styled segments. Newlines stay inside segment text. */
export function parseAnsi(input: string): AnsiSegment[] {
  const segments: AnsiSegment[] = [];
  let style: Style = {};
  let buffer = "";
  let i = 0;

  const flush = () => {
    if (!buffer) return;
    segments.push({ text: buffer, ...style });
    buffer = "";
  };

  while (i < input.length) {
    const ch = input[i]!;
    if (ch !== ESC) {
      buffer += ch;
      i++;
      continue;
    }
    const next = input[i + 1];
    if (next === "[") {
      const end = input.indexOf("m", i + 2);
      const semi = input.indexOf(";", i + 2);
      const isSgr = end !== -1 && (semi === -1 || semi < end) && /^[0-9;]*$/.test(input.slice(i + 2, end));
      if (isSgr) {
        flush();
        const raw = input.slice(i + 2, end);
        const codes = raw === "" ? [0] : raw.split(";").map((n) => (n === "" ? 0 : Number.parseInt(n, 10)));
        style = applyCodes(style, codes.filter((n) => Number.isFinite(n)));
        i = end + 1;
        continue;
      }
      // Non-SGR CSI (cursor moves etc.): skip to the final byte.
      let j = i + 2;
      while (j < input.length && !/[A-Za-z~]/.test(input[j]!)) j++;
      i = j + 1;
      continue;
    }
    if (next === "]") {
      // OSC (hyperlinks, titles): skip to BEL or ST.
      let j = i + 2;
      while (j < input.length && input[j] !== "\u0007" && !(input[j] === ESC && input[j + 1] === "\\")) j++;
      i = input[j] === "\u0007" ? j + 1 : j + 2;
      continue;
    }
    // Two-byte escape: skip it.
    i += next === undefined ? 1 : 2;
  }
  flush();
  return segments;
}
