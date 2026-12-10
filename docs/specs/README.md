# Component specs

Source of truth for behavior when framework implementations diverge.
Change behavior here first, then update each framework package.
Defined in `docs/rfc/RFC-0001-monorepo-fase-0.md` section 4.3.

## Scope

Chat/AI components (the nearui differentiator) plus core primitives:

| Spec | Implementation (Solid reference) | Shared logic |
| --- | --- | --- |
| [button](button.md) | `packages/solid/src/ui/button/Button.tsx` | — |
| [icon-button](icon-button.md) | `packages/solid/src/ui/icon-button/IconButton.tsx` | — (shares Button hover CSS) |
| [card](card.md) | `packages/solid/src/ui/card/Card.tsx` | — |
| [app layout](app-layout.md) | `packages/solid/src/ui/app-header/`, `app-footer/`, `screen/` | — |
| [text-field](text-field.md) | `packages/solid/src/ui/text-field/TextField.tsx` | — |
| [slider](slider.md) | `packages/solid/src/ui/slider/Slider.tsx` | — |
| [calendar](calendar.md) | `packages/solid/src/ui/calendar/Calendar.tsx` | — (shares grid with range-calendar) |
| [range-calendar](range-calendar.md) | `packages/solid/src/ui/range-calendar/RangeCalendar.tsx` | — (shares grid with calendar) |
| [select](select.md) | `packages/solid/src/ui/select/Select.tsx` | — |
| [dialog](dialog.md) | `packages/solid/src/ui/dialog/Dialog.tsx` | — |
| [tabs](tabs.md) | `packages/solid/src/ui/tabs/Tabs.tsx` | — |
| [combobox](combobox.md) | `packages/solid/src/ui/combobox/Combobox.tsx` | — |
| [segmented-control](segmented-control.md) | `packages/solid/src/ui/segmented-control/SegmentedControl.tsx` | — |
| [tooltip](tooltip.md) | `packages/solid/src/ui/tooltip/Tooltip.tsx` | — |
| [chat-composer](chat-composer.md) | `packages/solid/src/chat-composer/` | — |
| [conversation](conversation.md) | `packages/solid/src/conversation/` | — |
| [code-block](code-block.md) | `packages/solid/src/code-block/` | `@nearui/core` clipboard |
| [tool-call](tool-call.md) | `packages/solid/src/tool-call/` | `@nearui/core` clipboard |
| [reasoning](reasoning.md) | `packages/solid/src/reasoning/` | — |
| [terminal](terminal.md) | `packages/solid/src/terminal/` | `@nearui/core` `parseAnsi` |
| [context-meter](context-meter.md) | `packages/solid/src/context-meter/` | `@nearui/core` context accounting |
| [question-panel](question-panel.md) | `packages/solid/src/question-panel/` | `@nearui/core` questionnaire drafts |
| [snippet](snippet.md) | `packages/solid/src/snippet/` | `@nearui/core` clipboard |

The Solid reference implements dialog and tooltip without a headless
dependency. RFC-0001 section 4.4 expects framework ports of these
primitives to use that framework's headless library.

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
- **Fixtures.** Demo data lives with the docs demo or page that renders
  it, not in a shared fixture consumed by docs, playground, and tests.
  A behavior change updates that demo and this spec together.
- **Reduced motion.** Motion tokens (`--aui-duration-*`, `--aui-ease`,
  `--aui-spring`) drive transitions; nothing animates without respecting
  `prefers-reduced-motion` where the reference implementation does.
- **Finite loops.** A loading or streaming animation repeats for at most
  5 seconds, then holds its resting state. The status stays legible without
  motion: visible status text, a static glyph, or a solid caret. Never end a
  loop on a frame that would imply the activity finished or vanished.
