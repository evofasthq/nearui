# nearui installation and theming guide

nearui is an alpha UI library for **Solid 2.0**. It ships UI primitives and chat/AI components, a shared CSS-token package, and framework-independent TypeScript utilities. This guide describes the repository's current source; a released npm alpha can lag behind it. The declarations inside the installed package are always authoritative for that version.

## Support today

| Area | Status |
| --- | --- |
| `@nearui/solid` | Supported. Requires `solid-js` and `@solidjs/web` 2.x. |
| Build setup | Solid 2 + Vite 8 + Tailwind CSS v4, as shown below. |
| React | No package. `@nearui/react` is planned, not installable. |
| Vue | No package. `@nearui/vue` is planned, not installable. |
| Astro | No integration. Do not assume the Solid package works through an Astro Solid integration. |
| `@nearui/tokens` | Framework-independent CSS tokens. |
| `@nearui/core` | Framework-independent functions and types; imports no UI framework. |

There is no `create-nearui` scaffolder. Add nearui to an existing Solid 2 application; do not follow this guide to upgrade a Solid 1 project.

## Requirements

- Node.js `^20.19.0` or `>=22.12.0` (the Vite 8 requirement).
- An existing Solid 2 application using `solid-js@^2.0.5` and `@solidjs/web@^2.0.5`.
- Vite `8.x` with `@solidjs/vite-plugin` `3.x`.
- Tailwind CSS v4 with `@tailwindcss/vite` `4.x`.

nearui targets Solid 2 APIs and is not compatible with Solid 1.

## Install the alpha packages

The nearui packages publish under the `alpha` dist-tag. Install all three from the same tag so their versions stay aligned:

```bash
npm install @nearui/solid@alpha @nearui/core@alpha @nearui/tokens@alpha
npm install solid-js@^2.0.5 @solidjs/web@^2.0.5
npm install -D vite@^8.4.2 @solidjs/vite-plugin@^3.0.1 tailwindcss@^4.3.5 @tailwindcss/vite@^4.3.5
```

`@nearui/solid` declares `solid-js` and `@solidjs/web` as peer dependencies, so install them explicitly. The tooling line is only needed if the app does not already have that stack.

At the time of writing, the `alpha` tag resolves to `0.0.0-alpha.3`. The `latest` tag resolves to the older `0.0.0-alpha.0`, so do not omit the tag unless you pin an exact version. Check what is published and what you installed:

```bash
npm view @nearui/solid dist-tags
npm ls @nearui/solid @nearui/core @nearui/tokens
```

For a reproducible install, pin the exact version (for example, `@nearui/solid@0.0.0-alpha.3`) and keep the lockfile. Alpha releases may change APIs and component CSS.

## Configure Vite

Use the Solid 2 Vite plugin and the Tailwind v4 plugin in the app that builds nearui. If the project already has a Vite configuration, add both plugins instead of replacing unrelated options.

```ts
// vite.config.ts
import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [solid(), tailwindcss()],
});
```

## Configure TypeScript JSX

TypeScript must compile JSX for Solid, not React. Keep `jsx` as `preserve` and point `jsxImportSource` at `@solidjs/web`. Keep the project's other compiler options.

```json
{
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "@solidjs/web",
    "moduleResolution": "bundler",
    "types": ["vite/client"]
  }
}
```

A React-style `jsxImportSource` such as `react` or a `jsx` value such as `react-jsx` is not a supported nearui setup.

## Import the stylesheet once

Import Tailwind, then the public nearui stylesheet, from the application's entry stylesheet. Import the theme file last when you have one.

```css
/* src/styles.css */
@import "tailwindcss";
@import "@nearui/solid/styles.css";
@import "./theme.css";
```

```tsx
// src/index.tsx
import { render } from "@solidjs/web";
import "./styles.css";
import App from "./App";

render(() => <App />, document.getElementById("root")!);
```

`@nearui/solid/styles.css` loads the token defaults, the Tailwind v4 token mapping, and the compiled component class sources. Do not import individual component CSS files yourself; component modules import their own styles. The supported setup uses Tailwind CSS v4, so keep `@import "tailwindcss";` as the first import. No `tailwind.config.js` content globs are needed for nearui.

nearui does not style the page `<body>` for you. Apply the page tokens in the app, for example:

```css
body {
  background: var(--aui-page);
  color: var(--aui-ink);
  font-family: var(--aui-font);
  font-size: var(--aui-text-base);
}
```

## Imports

### Component imports

The package root exports UI primitives and the main chat/AI components:

```tsx
import { Button, Card, TextField } from "@nearui/solid";
import {
  ChatComposer,
  Conversation,
  Message,
  CodeBlock,
  ToolCall,
  Reasoning,
  ChainOfThought,
  Terminal,
  ContextMeter,
  QuestionPanel,
  Snippet,
  CopyButton,
} from "@nearui/solid";
```

Subpath imports expose narrower entry points. They resolve to the same implementations; use the form that matches the module boundary you want.

```tsx
import { Button } from "@nearui/solid/ui";

import ChatComposer from "@nearui/solid/chat-composer";
import { Conversation, Message } from "@nearui/solid/conversation";
import { CodeBlock } from "@nearui/solid/code-block";
import { ToolCall } from "@nearui/solid/tool-call";
import { Reasoning, ChainOfThought } from "@nearui/solid/reasoning";
import { Terminal, TerminalHeader, TerminalTitle, TerminalStatus, TerminalContent } from "@nearui/solid/terminal";
import { ContextMeter } from "@nearui/solid/context-meter";
import { QuestionPanel } from "@nearui/solid/question-panel";
import { Snippet, SnippetInput, SnippetCopyButton } from "@nearui/solid/snippet";
import { CopyButton } from "@nearui/solid/copy-button";
```

`@nearui/solid/chat-composer` has a default export; the other documented subpaths export named components. Import only paths listed in the package `exports`; deep paths into `dist/` are not public API.

### Other package imports

```ts
import { parseAnsi } from "@nearui/core/ansi";
import { copyText } from "@nearui/core/clipboard";
```

`@nearui/core` also has a root export and subpaths for `./format`, `./context-usage`, `./context-types`, `./questions`, and `./question-types`.

For theming, the token package exposes:

- `@nearui/tokens/tokens.css` — token defaults, dark overrides, and built-in visual styles.
- `@nearui/tokens/dark.css` — dark overrides only, for hosts that want to layer modes separately. The dark block is already included in `tokens.css`.
- `@nearui/tokens/tailwind-theme.css` — Tailwind v4 `@theme` mapping for utilities such as `bg-surface`, `text-ink`, `border-border`, `rounded-md`, and `shadow-card`.
- `@nearui/tokens/template.css` — the copyable override template.
- `@nearui/tokens/theme.schema.json` — generated token schema for tooling. It is generated from `tokens.css`; do not edit it by hand.

## Theming

### The token model

nearui styling is CSS-first. Components read `--aui-*` custom properties; the package does not require a JavaScript theme object. The main groups are:

| Group | Examples |
| --- | --- |
| Text | `--aui-ink`, `--aui-muted`, `--aui-placeholder` |
| Surfaces | `--aui-page`, `--aui-surface`, `--aui-overlay`, `--aui-subtle` |
| Borders | `--aui-border`, `--aui-border-strong`, `--aui-control-border` |
| Actions | `--aui-primary`, `--aui-on-primary`, `--aui-focus` |
| Status | `--aui-danger`, `--aui-warning`, `--aui-success`, `--aui-info`, plus their `-soft` variants |
| Palette | `--aui-blue` through `--aui-cyan`, intended for data and illustration |
| Shape and motion | radius, shadow, spacing, control-height, easing, and duration tokens |

The values are declared in `@nearui/tokens/tokens.css` inside a CSS `base` cascade layer. Your own unlayered theme rules therefore win over the defaults; importing the theme file after the nearui stylesheet keeps that order explicit and readable.

### Create a theme file

The command creates a complete override template at `nearui-theme.css` in the current directory. Run it in a project where `@nearui/solid` is installed:

```bash
npx nearui init
```

The command uses the `nearui` binary bundled with `@nearui/solid`, refuses to overwrite an existing file, and exits with an error when it cannot create the file. Import the result after the nearui stylesheet:

```css
@import "tailwindcss";
@import "@nearui/solid/styles.css";
@import "../nearui-theme.css";
```

Edit the token values in that file. A smaller override is also valid:

```css
/* src/theme.css, imported after @nearui/solid/styles.css */
:root {
  --aui-font: "Inter", system-ui, sans-serif;
  --aui-font-mono: "JetBrains Mono", ui-monospace, monospace;
  --aui-primary: #155e75;
  --aui-on-primary: #ffffff;
}

.dark,
[data-theme="dark"] {
  --aui-primary: #a5f3fc;
  --aui-on-primary: #083344;
}
```

The font token values only work when the app actually loads those fonts. nearui does not ship fonts, and the template's Geist names are not a fallback: set `--aui-font` and `--aui-font-mono` to fonts available in the app.

### Minimal overrides and custom output

Starting with `0.0.0-alpha.4`, use `--minimal` to create an override file without token values, preserving the built-in visual presets. Combine it with `--output` to choose a path:

```bash
npx nearui init --minimal --output src/nearui-theme.css
```

The parent directory must already exist. Both modes refuse to overwrite an existing file. Without `--minimal`, the command copies the complete token template; its overrides can mask the built-in presets. Earlier `0.0.0-alpha.3` supports only `npx nearui init`.

The minimal file contains no font overrides. Set fonts your app provides and add only the tokens you want to override:

```css
:root {
  --aui-font: system-ui, sans-serif;
  --aui-font-mono: ui-monospace, monospace;
}
```

To check the installed package version, run `npm ls @nearui/solid`. The source CLI also supports `npx nearui --version`; this flag is not available in `0.0.0-alpha.4`.

### Dark mode

Dark tokens are selected by `.dark` or `[data-theme="dark"]` on an ancestor, usually `<html>`:

```html
<html class="dark">
```

or:

```html
<html data-theme="dark">
```

The selector can also scope a subtree. `.dark` and `[data-theme="dark"]` set the dark tokens on the nearest matching element, and `.light` / `[data-theme="light"]` restore the light tokens, so a dark card inside a light page (or a light panel inside a dark one) can pin itself either way. `color-scheme` is set with each block so native controls, `light-dark()` and syntax-highlight palettes follow the same pin.

### Built-in visual styles

The token package includes three visual token presets in addition to the classic base:

- `glass` — frosted surfaces and a blue-slate page.
- `neu` — neumorphic shared-tone surfaces and paired shadows.
- `clay` — soft, high-radius pastel surfaces.

Switch them with `data-style` on the root element. Omit it for the classic style:

```html
<html data-style="clay">
```

Visual styles are page-wide by design and are not intended to be nested inside one another. In dark mode, combine the style with the `.dark` class on the same root:

```html
<html data-style="neu" class="dark">
```

The style-specific dark token selectors are written for combinations such as `:root[data-style="clay"].dark`; using only `data-theme="dark"` with a visual style is not the documented combination.

The docs application adds its own page backgrounds; those backgrounds are not part of `@nearui/solid/styles.css`. A complete `nearui-theme.css` generated by `nearui init` contains unlayered overrides that take precedence over these presets. Remove or scope conflicting overrides to use the built-in values.

### Tailwind utilities

`@nearui/solid/styles.css` imports `@nearui/tokens/tailwind-theme.css`, which maps tokens into Tailwind v4 namespaces. Use the utilities in app code when they fit:

```html
<div class="bg-surface text-ink border border-border rounded-md shadow-card">
  <p class="text-sm text-muted">Supporting copy</p>
  <button class="bg-primary text-on-primary">Save</button>
</div>
```

Prefer these token-backed utilities over literal colors so app chrome and nearui components stay in the same theme.

## Customizing components with classes

Many components expose a `class` prop and optional part-specific `*Class` props. The contract is augmentation, not replacement:

- Default classes stay on the element.
- Added classes are appended after the defaults.
- Class props are additive: where a component reads them reactively, changes update the class string without dropping defaults.
- The class attribute's order is not CSS precedence. Conflicting declarations are resolved by CSS specificity and stylesheet order.
- A part-specific class only affects a part that is actually rendered. It does not create a missing header, footer, or overlay.
- If a declaration does not win, increase selector specificity or use Tailwind's important modifier. For colors, radii, shadows, and spacing, prefer changing the token instead of fighting internal utilities.

The available hooks differ by component. The exported props type is authoritative; `docs/specs/` describes the documented subset. For example, `Card` exposes root and section hooks:

```tsx
import { Button, Card } from "@nearui/solid";

<Card
  class="max-w-lg"
  headerClass="bg-subtle"
  contentClass="space-y-2"
  footerClass="text-sm"
  title="Deploy"
  footer={<Button class="w-full">Deploy</Button>}
>
  <p class="text-muted">Review the generated build before publishing.</p>
</Card>
```

`ChatComposer` exposes hooks for its internal regions, such as `bodyClass`, `inputClass`, `toolsClass`, `footClass`, and `menuClass`:

```tsx
<ChatComposer class="max-w-2xl" placeholder="Ask anything" />
```

Other components may expose only `class`, only part hooks, or a native attribute set. Some compound components accept `class` on each exported part as well:

```tsx
<Terminal output={"$ npm run check\n"} onClear={() => {}}>
  <TerminalHeader class="bg-subtle">
    <TerminalTitle>check</TerminalTitle>
  </TerminalHeader>
  <TerminalContent />
</Terminal>
```

Do not assume a `*Class` prop exists because another component has one. Inspect the component's exported props type before using a hook.

## Caveats

- **Alpha APIs move.** Pin exact versions when reproducibility matters. APIs, prop names, and rendered CSS can change between alpha releases.
- **Source can be ahead of npm.** This guide describes the current repository. A feature described here, including `npx nearui init --output`, may not exist in the installed alpha. Check the installed declarations and package files.
- **`latest` is not the newest alpha.** All three nearui packages currently use the `alpha` dist-tag for `0.0.0-alpha.3`; `latest` points to `0.0.0-alpha.0`. Use `@alpha` or an exact version.
- **The theme template controls token values, not component internals.** It does not change markup, part structure, internal CSS, or accessibility wiring.
- **CSS can change visually even when TypeScript APIs do not.** Updating nearui can change appearance without a type error. Review visual changes when upgrading.
- **The template is a snapshot.** Package updates do not overwrite your local theme file. Compare it with `@nearui/tokens/template.css` after upgrades so your copy reflects the current token set.
- **Fonts are the app's responsibility.** The default Geist token values work only if the app provides those fonts.
- **Only the Solid 2 setup is supported.** There are no install commands for React, Vue, or Astro, and no framework-agnostic component package.
- **Deep imports are private.** Only paths declared in each package's `exports` map are public.

## Related documentation

- [nearui API reference index](./api.md) — public exports, package subpaths, component types, and behavior specs.
- [nearui documentation index](../llms.txt) — entry point for AI agents.
- [Source repository](https://github.com/evofasthq/nearui) — manifests, implementation, and release information.