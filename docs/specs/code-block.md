# code-block

- Reference implementation: `src/components/code-block/CodeBlock.tsx`
- Shared logic: @nearui/core `copyText`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `code*` | string, exact text shown and copied |
| `language? / languages? / onLanguageChange?` | syntax highlighting and language picker |
| `filename?` | string header label |
| `showLineNumbers?` | boolean |
| `wrap?` | boolean, soft-wrap instead of scroll |
| `copyable? / onCopy?` | copy button and callback |
| `maxHeight?` | height cap with inner scroll |

## Behavior

Copy uses @nearui/core clipboard (async Clipboard API, textarea fallback, never throws).

Syntax colors follow the effective theme of the block, not the page: the nearest `.light` / `.dark` / `[data-theme]` ancestor decides, so a code block pinned to light inside a dark page renders the light Shiki palette and the reverse. The palette switch reads `color-scheme` (via `light-dark()`); engines without it fall back to the page-level `.dark` / `[data-theme="dark"]` match.

## Customization

Every class prop adds to the default classes; CSS cascade decides conflicting declarations. They react to changes and never create a part that would not otherwise render.

| Prop | Element |
| --- | --- |
| `class` | code block figure |
| `headerClass` | header row |
| `metaClass` | filename and language cluster |
| `actionsClass` | trailing actions cluster (extra actions, language picker, copy) |
| `bodyClass` | scrollable code area |
| `preClass` | `<pre>` holding the code |
