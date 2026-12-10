import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ChevronDown, Terminal } from "@lucide/solid";
import type { BundledLanguage, BundledTheme, HighlighterGeneric, ThemedToken } from "shiki";
import { CopyButton } from "../copy-button/CopyButton";
import "./code-block.css";

export type CodeBlockProps = {
  /** Exact text placed in the code area and on the clipboard. */
  code: string;
  /** Language label and Shiki grammar. Defaults to "text". */
  language?: string;
  /** Optional file name, shown before the language. */
  filename?: string;
  /** Offer a compact language selector. Needs more than one entry to render. */
  languages?: string[];
  /** Called when the reader picks another language. */
  onLanguageChange?: (language: string) => void;
  /** Show a non-selectable line-number gutter. */
  showLineNumbers?: boolean;
  /** Wrap long lines instead of scrolling horizontally. */
  wrap?: boolean;
  /** Caps the scrollable area. Numbers are pixels; strings use CSS units. */
  maxHeight?: number | string;
  /** Set false to omit the copy control. */
  copyable?: boolean;
  /** Called after a successful copy. */
  onCopy?: (code: string) => void;
  /** Extra controls rendered before the copy button. */
  actions?: JSX.Element;
  /** Accessible name for the figure. */
  ariaLabel?: string;
  class?: string;
  /** Extra classes for the header row. */
  headerClass?: string;
  /** Extra classes for the filename and language cluster. */
  metaClass?: string;
  /** Extra classes for the trailing actions cluster. */
  actionsClass?: string;
  /** Extra classes for the scrollable code area. */
  bodyClass?: string;
  /** Extra classes for the `<pre>` that holds the code. */
  preClass?: string;
};

type CodeToken = { content: string; style?: Record<string, string> };
type CodeLine = CodeToken[];

/** Display names for the short language ids used by fence info strings. */
const LANGUAGE_LABELS: Record<string, string> = {
  bash: "Bash",
  c: "C",
  cpp: "C++",
  csharp: "C#",
  css: "CSS",
  go: "Go",
  html: "HTML",
  java: "Java",
  javascript: "JavaScript",
  js: "JavaScript",
  json: "JSON",
  jsx: "JSX",
  kotlin: "Kotlin",
  markdown: "Markdown",
  md: "Markdown",
  php: "PHP",
  py: "Python",
  python: "Python",
  rb: "Ruby",
  ruby: "Ruby",
  rust: "Rust",
  sh: "Shell",
  shell: "Shell",
  sql: "SQL",
  swift: "Swift",
  text: "Text",
  ts: "TypeScript",
  tsx: "TSX",
  typescript: "TypeScript",
  xml: "XML",
  yaml: "YAML",
  yml: "YAML",
  zsh: "Shell",
};

/** Fence labels that should render as plain text instead of loading a grammar. */
const PLAIN_LANGUAGES: Record<string, string> = {
  code: "text",
  console: "bash",
  plain: "text",
  plaintext: "text",
  text: "text",
};

const MAX_CACHE_ENTRIES = 32;
const MAX_HIGHLIGHT_LENGTH = 120_000;

const tokenCache = new Map<string, CodeLine[]>();
const unsupportedLanguages = new Set<string>();
let highlighterPromise: Promise<HighlighterGeneric<BundledLanguage, BundledTheme>> | undefined;

function languageLabel(value: string): string {
  return LANGUAGE_LABELS[value.toLowerCase()] ?? value;
}

function normalizeLanguage(value: string): string {
  const id = value.trim().toLowerCase();
  if (!id) return "text";
  return PLAIN_LANGUAGES[id] ?? id;
}

function cacheKey(language: string, code: string): string {
  return `${normalizeLanguage(language)}\u0000${code}`;
}

function rawLines(code: string): CodeLine[] {
  return code.split("\n").map((line) => (line ? [{ content: line }] : []));
}

function toCodeLines(lines: ThemedToken[][]): CodeLine[] {
  return lines.map((line) => {
    const tokens: CodeLine = [];
    for (const token of line) {
      if (!token.content) continue;
      const style = token.htmlStyle;
      tokens.push(style && Object.keys(style).length > 0 ? { content: token.content, style } : { content: token.content });
    }
    return tokens;
  });
}

function getHighlighter(): Promise<HighlighterGeneric<BundledLanguage, BundledTheme>> {
  if (!highlighterPromise) {
    // Lazy chunk: the transcript surface stays light until real code needs a grammar.
    highlighterPromise = import("shiki").then(({ createHighlighter, createJavaScriptRegexEngine }) =>
      createHighlighter({
        themes: ["github-light", "github-dark"],
        langs: [],
        engine: createJavaScriptRegexEngine(),
      }),
    );
  }
  return highlighterPromise;
}

/** Returns highlighted lines, or null when plain text is the honest answer. */
async function highlightCode(code: string, language: string): Promise<CodeLine[] | null> {
  const id = normalizeLanguage(language);
  if (!code || id === "text" || code.length > MAX_HIGHLIGHT_LENGTH) return null;

  const key = `${id}\u0000${code}`;
  const cached = tokenCache.get(key);
  if (cached) return cached;
  if (unsupportedLanguages.has(id)) return null;

  let highlighter: HighlighterGeneric<BundledLanguage, BundledTheme>;
  try {
    highlighter = await getHighlighter();
  } catch {
    return null;
  }

  try {
    await highlighter.loadLanguage(id as BundledLanguage);
  } catch {
    // Unknown or incomplete fence label: keep the code readable, drop highlighting.
    unsupportedLanguages.add(id);
    return null;
  }

  try {
    const result = highlighter.codeToTokens(code, {
      lang: id as BundledLanguage,
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: false,
    });
    const lines = toCodeLines(result.tokens);
    if (tokenCache.size >= MAX_CACHE_ENTRIES) {
      const oldest = tokenCache.keys().next();
      if (!oldest.done) tokenCache.delete(oldest.value);
    }
    tokenCache.set(key, lines);
    return lines;
  } catch {
    return null;
  }
}

export function CodeBlock(props: CodeBlockProps) {
  // Writable derived: follows the `language` prop when the parent drives it,
  // holds the reader's pick while uncontrolled — no body read of the prop.
  const [pickedLanguage, setPickedLanguage] = createSignal(
    () => props.language ?? props.languages?.[0] ?? "text",
  );

  const language = () => props.language ?? pickedLanguage();
  const options = createMemo(() => {
    const list = props.languages?.filter(Boolean) ?? [];
    const current = language();
    return current && !list.includes(current) ? [current, ...list] : list;
  });
  const hasSelector = () => options().length > 1;

  const chooseLanguage = (next: string) => {
    if (next === language()) return;
    if (props.language === undefined) setPickedLanguage(next);
    props.onLanguageChange?.(next);
  };

  // Highlighting is async work off the render path: the effect apply starts it
  // and writes the result into a signal, so `lines` below stays synchronous and
  // no <Loading> boundary is needed (plain text shows until the result lands).
  const [highlight, setHighlight] = createSignal<{ key: string; lines: CodeLine[] } | null>(null);
  createEffect(
    () => ({ code: props.code, language: language() }),
    ({ code, language: lang }) => {
      const key = cacheKey(lang, code);
      void highlightCode(code, lang).then((result) => {
        if (result) setHighlight({ key, lines: result });
      });
    },
  );

  const plain = createMemo(() => rawLines(props.code));
  const lines = createMemo<CodeLine[]>(() => {
    const result = highlight();
    const expected = cacheKey(language(), props.code);
    return result && result.key === expected ? result.lines : plain();
  });

  const maxHeightStyle = () => {
    if (props.maxHeight === undefined) return undefined;
    const value = typeof props.maxHeight === "number" ? `${props.maxHeight}px` : props.maxHeight;
    return { "--ds-code-block-max-height": value };
  };

  return (
    <figure
      class={`ds-code-block ${props.class ?? ""}`}
      aria-label={props.ariaLabel ?? `${props.filename ?? languageLabel(language())} code`}
      style={maxHeightStyle()}
    >
      <div class={`ds-code-block__header ${props.headerClass ?? ""}`}>
        <div class={`ds-code-block__meta ${props.metaClass ?? ""}`}>
          <Terminal class="ds-code-block__icon" size={14} stroke-width={1.8} aria-hidden="true" />
          <Show when={props.filename}>
            <span class="ds-code-block__filename">{props.filename}</span>
          </Show>
          <Show when={!hasSelector()}>
            <span class="ds-code-block__language" data-primary={props.filename ? undefined : "true"}>
              {languageLabel(language())}
            </span>
          </Show>
        </div>
        <div class={`ds-code-block__actions ${props.actionsClass ?? ""}`}>
          {props.actions}
          <Show when={hasSelector()}>
            <span class="ds-code-block__language-control">
              <select
                class="ds-code-block__language-select"
                aria-label="Code language"
                value={language()}
                onChange={(event) => chooseLanguage(event.currentTarget.value)}
              >
                <For each={options()}>
                  {(option) => <option value={option}>{languageLabel(option)}</option>}
                </For>
              </select>
              <ChevronDown
                class="ds-code-block__language-chevron"
                size={12}
                stroke-width={1.8}
                aria-hidden="true"
              />
            </span>
          </Show>
          <Show when={props.copyable !== false}>
            <CopyButton
              value={props.code}
              label="Copy"
              ariaLabel={`Copy ${props.filename ?? languageLabel(language())} code`}
              onCopy={props.onCopy}
            />
          </Show>
        </div>
      </div>

      <div class={`ds-code-block__body ${props.bodyClass ?? ""}`} data-wrap={props.wrap ? "true" : undefined}>
        <pre class={`ds-code-block__code ${props.preClass ?? ""}`} tabindex={0}>
          <code>
            <For each={lines()}>
              {(line, index) => (
                <span class="ds-code-block__line">
                  <Show when={props.showLineNumbers}>
                    <span class="ds-code-block__line-number" aria-hidden="true">
                      {index() + 1}
                    </span>
                  </Show>
                  <span class="ds-code-block__line-content">
                    <For each={line}>
                      {(token) =>
                        token.style ? (
                          <span class="ds-code-block__token" style={token.style}>
                            {token.content}
                          </span>
                        ) : (
                          token.content
                        )
                      }
                    </For>
                  </span>
                </span>
              )}
            </For>
          </code>
        </pre>
      </div>
    </figure>
  );
}
