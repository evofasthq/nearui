# nearui — agent instructions

Solid 2.0 (`solid-js@^2.0.5`, `@solidjs/web@^2.0.5`) + Vite 8 + Tailwind CSS v4 (`tailwindcss@^4.3.5`, `@tailwindcss/vite`). CSS-first config: theme tokens live in `src/design/tokens.css`, mapped to Tailwind namespaces via `@theme` in `src/styles/app.css` (`bg-surface`, `text-muted`, `border-border`, …). Per-component CSS files under `src/components/` sit beside Tailwind utilities; don't re-declare tokens in `app.css`.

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
