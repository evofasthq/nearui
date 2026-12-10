/**
 * Minimal SGR parser for terminal output. Handles the codes real tools emit:
 * reset, bold, italic, underline, dim, standard/bright fg + bg, 256-colour
 * and truecolor sequences. Unknown or malformed sequences are dropped, never
 * shown. Links (OSC 8) and other escapes are stripped.
 *
 * This module is DOM-free. The palette comes from the `theme` option, so the
 * framework package resolves the effective theme of the subtree (nearest
 * `.dark` / `.light` / `[data-theme]` scope, then computed `color-scheme`)
 * and feeds it back when that scope changes.
 */

export type AnsiTheme = "light" | "dark";

export type ParseAnsiOptions = {
  /** Palette for the 16 standard/bright colours. Defaults to "light". */
  theme?: AnsiTheme;
};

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

// Standard SGR order: 0 black, 1 red, 2 green, 3 yellow, 4 blue, 5 magenta,
// 6 cyan, 7 white. Hues are the repo palette, verified >= 4.5:1 on the theme
// ground (#ffffff light, #1c1c1e dark); bright variants stay readable too.
const LIGHT_ANSI = ["#18181b", "#c4320a", "#176f40", "#955000", "#0066cc", "#c2185b", "#0e7490", "#52525b"];
const LIGHT_ANSI_BRIGHT = ["#3f3f46", "#b91c1c", "#15803d", "#a16207", "#1d4ed8", "#be185d", "#155e75", "#71717a"];
const DARK_ANSI = ["#8e8e93", "#ff8a7a", "#5fd08f", "#ffc06a", "#4fb0fe", "#f472b6", "#14b3f0", "#e8e8e8"];
const DARK_ANSI_BRIGHT = ["#c7c7cc", "#ffa494", "#7ee2a8", "#ffd08a", "#6cc3ff", "#f9a8d4", "#4cc9f5", "#ffffff"];

const PALETTES: Record<AnsiTheme, readonly [readonly string[], readonly string[]]> = {
  light: [LIGHT_ANSI, LIGHT_ANSI_BRIGHT],
  dark: [DARK_ANSI, DARK_ANSI_BRIGHT],
};

// CSS clamps out-of-range components; rounding keeps the output compact.
const rgb = (r: number, g: number, b: number) =>
  `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;

/**
 * Colour for a 256-colour index. 0-15 follow the theme palette, 16-255 are
 * the fixed cube/greyscale ramp. Out-of-range indices return "" so the
 * caller keeps the colour it already had.
 */
export function ansi256Color(index: number, theme: AnsiTheme = "light"): string {
  if (!Number.isInteger(index) || index < 0 || index > 255) return "";
  if (index < 8) return PALETTES[theme][0]![index]!;
  if (index < 16) return PALETTES[theme][1]![index - 8]!;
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

type Style = {
  fg?: string;
  bg?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  dim?: boolean;
};

// SGR 0 clears every attribute; codes after it in the same sequence still apply.
function reset(next: Style): void {
  next.fg = undefined;
  next.bg = undefined;
  next.bold = undefined;
  next.dim = undefined;
  next.italic = undefined;
  next.underline = undefined;
}

function applyCodes(style: Style, codes: number[], theme: AnsiTheme): Style {
  const next: Style = { ...style };
  for (let i = 0; i < codes.length; i++) {
    const code = codes[i]!;
    if (code === 0) reset(next);
    else if (code === 1) next.bold = true;
    else if (code === 2) next.dim = true;
    else if (code === 3) next.italic = true;
    else if (code === 4) next.underline = true;
    else if (code === 22) {
      next.bold = undefined;
      next.dim = undefined;
    } else if (code === 23) next.italic = undefined;
    else if (code === 24) next.underline = undefined;
    else if (code === 39) next.fg = undefined;
    else if (code === 49) next.bg = undefined;
    else if (code >= 30 && code <= 37) next.fg = PALETTES[theme][0]![code - 30]!;
    else if (code >= 40 && code <= 47) next.bg = PALETTES[theme][0]![code - 40]!;
    else if (code >= 90 && code <= 97) next.fg = PALETTES[theme][1]![code - 90]!;
    else if (code >= 100 && code <= 107) next.bg = PALETTES[theme][1]![code - 100]!;
    else if (code === 38 || code === 48) {
      // Extended colour: 5;<n> or 2;<r>;<g>;<b>. A truncated sequence is
      // dropped with the rest of its list; its payload never reads as SGR.
      const isFg = code === 38;
      const mode = codes[i + 1];
      if (mode === 5) {
        const c = ansi256Color(codes[i + 2]!, theme);
        i += 2;
        if (!c) continue;
        if (isFg) next.fg = c;
        else next.bg = c;
      } else if (mode === 2 && codes[i + 4] !== undefined) {
        const c = rgb(codes[i + 2]!, codes[i + 3]!, codes[i + 4]!);
        i += 4;
        if (isFg) next.fg = c;
        else next.bg = c;
      } else {
        break;
      }
    }
  }
  // Strip cleared flags so segment equality stays cheap.
  if (!next.bold) delete next.bold;
  if (!next.dim) delete next.dim;
  if (!next.italic) delete next.italic;
  if (!next.underline) delete next.underline;
  if (!next.fg) delete next.fg;
  if (!next.bg) delete next.bg;
  return next;
}

const isDigit = (ch: string | undefined): boolean =>
  ch !== undefined && ch >= "0" && ch <= "9";

/** Parse raw output into styled segments. Newlines stay inside segment text. */
export function parseAnsi(input: string, options: ParseAnsiOptions = {}): AnsiSegment[] {
  const theme = options.theme ?? "light";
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
      let j = i + 2;
      while (j < input.length && (isDigit(input[j]) || input[j] === ";")) j++;
      if (input[j] === "m") {
        flush();
        const raw = input.slice(i + 2, j);
        const codes = raw === "" ? [0] : raw.split(";").map((n) => (n === "" ? 0 : Number.parseInt(n, 10)));
        style = applyCodes(style, codes, theme);
        i = j + 1;
        continue;
      }
      // Non-SGR CSI (cursor moves etc.): skip to the final byte.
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