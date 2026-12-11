# nearui — agent instructions

nearui adalah library UI multi-framework. Solid 2.0 adalah implementasi referensi yang tersedia saat ini, bukan batas proyek. React, Vue, Svelte, dan dukungan/integrasi Astro ada dalam roadmap; jangan menganggap paket atau integrasinya sudah tersedia. Urutan port komponen tetap mengikuti RFC: React berikutnya, lalu Vue dan Svelte; pendekatan serta urutan Astro belum ditetapkan.

Docs dan playground saat ini memakai Solid 2.0 (`solid-js@^2.0.5`, `@solidjs/web@^2.0.5`), Vite 8, dan Tailwind CSS v4. Token CSS-first berada di `packages/tokens/tokens.css`, dengan mapping `@theme` di `packages/tokens/tailwind-theme.css`; jangan mendeklarasikan ulang nilai token di aplikasi atau komponen.

## Monorepo (RFC-0001)

Roadmap: [`docs/rfc/RFC-0001-monorepo-fase-0.md`](docs/rfc/RFC-0001-monorepo-fase-0.md). Fondasi `tokens` dan `core`, spec, situs docs, playground, serta package referensi Solid sudah ada; ketiga package telah dirilis sebagai npm alpha.

Layout (npm workspaces, root tetap private):

```
packages/tokens/        @nearui/tokens — tokens.css, dark.css, tailwind-theme.css, template.css, theme.schema.json
packages/core/          @nearui/core — TS murni: ansi, format, context-usage, clipboard, questions, types
packages/solid/         @nearui/solid — implementasi referensi; React/Vue/Svelte direncanakan
apps/docs/              situs dokumentasi di apps/docs/src/
apps/playground/        editor token live gaya tweakcn, ekspor template.css
docs/specs/             spec per komponen: props, state, keyboard, a11y, fixture
```

Package boundaries (one-way: `tokens`/`core` → framework packages; never reverse, never framework-to-framework):

- **`@nearui/tokens` is the only place token values are declared.** A component reads `var(--aui-*)`, never a literal. `tailwind-theme.css` (`@theme` mapping) lives here too; do not re-declare tokens in `app.css` or in components. `template.css` is the user-copyable override layer (shadcn-style): defaults ship in `tokens.css`, user values in their copy of `template.css` win by cascade. Font tokens keep no fallback: the host app provides `--aui-font` and `--aui-font-mono`.
- **`theme.schema.json` is generated from `tokens.css`.** Never hand-edit it. Playground and future CLI read it; a token change without regenerating is drift. `src/design/tokens.ts` is the docs-data predecessor and is retired once generation runs.
- **`@nearui/core` imports no framework.** No `solid-js`, `react`, `vue`, or `svelte` in core, and no DOM except `clipboard.ts`, which returns a boolean. `reasoning/utils.ts` stays Solid-side as-is (it uses `createSignal`); split pure logic into core only when a framework port actually needs it.
- **Framework packages carry presentation + wiring only.** No duplicated core logic, no literal colors or spacing. Complex primitives (dialog, select, menu, popover, tooltip) sit on the per-framework headless library (Kobalte/Radix/Reka/Bits); do not reimplement overlay behavior from scratch.
- **Specs in `docs/specs/` are the source of truth when implementations diverge.** Change behavior in the spec first, then each framework package. Demo fixtures currently live with their demos; share them when ports or tests require it.
- **Publishing is npm, scope `@nearui`** (`@nearui/tokens`, `@nearui/core`, `@nearui/solid`; framework ports are planned). Library build is separate from the docs site build. Changing or removing a token name/value is a breaking change for `template.css` users. The RFC fixes React as the second framework and prioritizes chat/AI components and core primitives; Astro integration is a separate roadmap item, not an existing package.

## Responsive dan aksesibilitas komponen

- Setiap komponen baru atau perubahan komponen harus dirancang dan diperiksa untuk layar sempit, menengah, dan lebar; konten harus reflow tanpa overflow halaman atau kontrol terpotong. Uji juga teks panjang dan zoom 200% bila relevan.
- Interaksi harus dapat digunakan dengan keyboard, sentuh, dan teknologi bantu: gunakan elemen semantik, nama dan label yang jelas, state ARIA yang sesuai, urutan fokus logis, serta indikator fokus yang terlihat. Jangan mengandalkan hover atau warna saja.
- Sediakan target sentuh yang memadai, dukung `prefers-reduced-motion`, dan periksa kontras teks, batas kontrol, serta fokus pada tema dan state yang didukung.
- Untuk overlay, pastikan fokus terisolasi dan kembali ke pemicu, Escape hanya menutup lapisan teratas, dan konten di belakang modal tidak interaktif. Gunakan primitive headless sesuai batas package di atas.
- Sebelum menyelesaikan perubahan, verifikasi perilaku komponen yang terkena di browser pada viewport dan state yang relevan, termasuk keyboard dan sentuh; jalankan pengujian terkait yang tersedia. Catat batas verifikasi, termasuk bila screen reader atau perangkat fisik belum diuji.

## Solid 2.0

This project uses Solid 2.0 (`solid-js` 2.x with `@solidjs/web`). Components run once;
there is no re-render. Read `node_modules/solid-js/CHEATSHEET.md` before writing Solid code,
especially its last section, "What changed from 1.x".

Rules that matter most:

- Props are read, never destructured: `props.name` inside JSX, a memo, or an effect.
  `function Comp({ name })` loses reactivity. Pass values, not accessors: `<Child count={count()} />`.
- `createEffect(compute, apply)` takes two functions. The first reads reactive values and
  returns a result; the second receives it and performs side effects. One argument is an error.
- Stores are written through the draft: `setStore(s => { s.user.name = "Ada" })`.
  There are no path setters and no `produce`.
- Read reactive values inside JSX, a memo, or an effect, never at the top of a component body.
- Do not write a signal or store from a memo, an effect's compute function, or a component body.
  Write from event handlers, `onSettled`, or actions.

Names that no longer exist, and what to use:

- `solid-js/web` -> `@solidjs/web`; `solid-js/store` -> `solid-js`
- `Suspense` -> `Loading`; `SuspenseList` -> `Reveal`; `ErrorBoundary` -> `Errored`
- `mergeProps` -> `merge`; `splitProps` -> `omit`; `unwrap` -> `snapshot`; `onMount` -> `onSettled`
- `createResource` -> an async `createMemo` or `createStore(fn)` read under `<Loading>`
- `createSelector` -> `createProjection`; `createComputed` -> `createMemo` or a two-function `createEffect`
- `batch` -> writes batch on a microtask (`flush()` applies them now); `on()` -> the compute half of `createEffect`
- `startTransition` / `useTransition` -> built in; `isPending()` reports an in-flight change
- `Index` -> `<For keyed={false}>`; `indexArray` -> `mapArray`; `createMutable` -> `createStore` with draft setters
- `onError` / `catchError` -> `<Errored>` or the `error` option of `createEffect`
- `classList` -> `class={{ active: isActive() }}`; `use:` directives -> `ref={factory(args)}`
- `Context.Provider` -> `<Context value={...}>`; `equalFn` -> `isEqual`; `getListener` -> `getObserver`

Tooling:

- Skills: `node_modules/solid-js/skills/solid-2.0/SKILL.md` (primer),
  `node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md` (every warning code and its fix),
  `node_modules/@solidjs/diagnostics/skills/agent-loops/SKILL.md` (capture evidence, assert budgets),
  `node_modules/@solidjs/web/skills/server-components/SKILL.md` (server components and slots).
- A console warning with a bracketed code, such as `[REACTIVE_WRITE_IN_OWNED_SCOPE]`, is a defect.
  Look it up in the repair guide; do not suppress it.
- Verify a reactive change with `captureArtifact` and `expectNoDiagnostics` from `@solidjs/diagnostics`,
  or `POST /__solid/diagnostics` on the dev server with `{"method":"begin"}` ... `{"method":"end"}`.
- Lint with `eslint-plugin-solid/configs/v2` (or `v2-strict`).
- Docs: https://docs.solidjs.com/llms.txt; append `.md` to any page URL for its Markdown.

## Installed skills (project `.agents/skills/`)

- `solid-2.0` — read before the first Solid edit (symlink → `node_modules/solid-js/skills/solid-2.0`, version-locked to 2.0.5).
- `solid-2.0-cheatsheet` — exact signatures + 1.x→2.0 removals (symlink → `node_modules/solid-js/skills/solid-2.0-cheatsheet`).
- `reactivity-diagnostics` — repair guide per `[CODE]` diagnostic (symlink → `node_modules/solid-js/skills/reactivity-diagnostics`).
- `server-components` — `"use server"` components and slots (symlink → `node_modules/@solidjs/web/skills/server-components`).
- `tailwindcss` — Tailwind v4.1 reference set (theme vars, variants, responsive, layout/effects/features) from `hairyf/skills`.
- `tailwind-4-docs` — official Tailwind v4 docs snapshot in `references/docs/` (4.6 MB, init via `scripts/sync_tailwind_docs.py --accept-docs-license`; refresh weekly). Fallbacks: `references/gotchas.md`, `references/engineering-playbook.md`.

Refresh with `npm run` (n/a) → `npx skills sync --no-frozen-lockfile` (Solid, from `node_modules`) and `npx skills update` (Tailwind). Lockfile: `skills-lock.json`.

Not installed (not applicable here): `@solidjs/diagnostics` (`agent-loops` skill) — package absent from `node_modules`; `eslint-plugin-solid` — not a dependency yet. Both are optional; add only if a task needs diagnostic capture or lint.
