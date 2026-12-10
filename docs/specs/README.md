# Component specs

Source of truth for behavior when framework implementations diverge.
Change behavior here first, then update each framework package.
Defined in `docs/rfc/RFC-0001-monorepo-fase-0.md` section 4.3.

## Scope (Fase 0 subset)

Chat/AI components (the nearui differentiator) plus core primitives:

| Spec | Implementation (Solid reference) | Shared logic |
| --- | --- | --- |
| [button](button.md) | `src/components/ui/button/Button.tsx` | — |
| [text-field](text-field.md) | `src/components/ui/text-field/TextField.tsx` | — |
| [select](select.md) | `src/components/ui/select/Select.tsx` | — |
| [dialog](dialog.md) | `src/components/ui/dialog/Dialog.tsx` | headless per framework |
| [tabs](tabs.md) | `src/components/ui/tabs/Tabs.tsx` | — |
| [tooltip](tooltip.md) | `src/components/ui/tooltip/Tooltip.tsx` | headless per framework |
| [chat-composer](chat-composer.md) | `src/components/chat-composer/` | — |
| [conversation](conversation.md) | `src/components/conversation/` | — |
| [code-block](code-block.md) | `src/components/code-block/` | `@nearui/core` clipboard |
| [tool-call](tool-call.md) | `src/components/tool-call/` | `@nearui/core` clipboard |
| [reasoning](reasoning.md) | `src/components/reasoning/` | — |
| [terminal](terminal.md) | `src/components/terminal/` | `@nearui/core` `parseAnsi` |
| [context-meter](context-meter.md) | `src/components/context-meter/` | `@nearui/core` context accounting |
| [question-panel](question-panel.md) | `src/components/question-panel/` | `@nearui/core` questionnaire drafts |
| [snippet](snippet.md) | `src/components/snippet/` | `@nearui/core` clipboard |

## Shared rules (all components)

- **Tokens only.** Colors, spacing, radius, shadows, motion come from
  `--aui-*` (`@nearui/tokens`). No literal values in components.
- **Focus.** One ring everywhere: `--aui-focus`, 2px, `:focus-visible`
  only. Offset 2px outside, never on text fields. See design-system
  Focus page and `focusRules` in `packages/tokens/index.ts`.
- **States required.** Default, hover, pressed/active, disabled,
  loading (where applicable), error (where applicable). No happy-path
  only components.
- **Keyboard.** Every interactive element reachable by Tab; Escape
  closes overlays; arrow keys where the pattern calls for them (Tabs,
  Select, menus). Focus is never lost to `body` on close.
- **Fixtures.** Demo data is shared across docs, playground, and
  tests. A behavior change updates the fixture and this spec together.
- **Reduced motion.** Motion tokens (`--aui-duration-*`, `--aui-ease`,
  `--aui-spring`) drive transitions; nothing animates without respecting
  `prefers-reduced-motion` where the reference implementation does.
