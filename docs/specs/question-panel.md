# question-panel

- Reference implementation: `src/components/question-panel/QuestionPanel.tsx`
- Shared logic: @nearui/core questionnaire drafts: `emptyDraft`, `toggleChoice`, `setNotes`, `isAnswered`, `isComplete`, `answeredOnly`; types `QuestionRequest`, `QuestionPrompt`, `QuestionChoice`, `QuestionAnswer`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `request*` | `QuestionRequest`: prompt list plus `mode` (`default` accept/cancel, `plan` adds interview exits) |
| `onAnswer*` | (answers) => void, payload from `answeredOnly` |
| `onCancel*` | () => void |
| `onChat? / onSkip?` | optional exits; each button renders only when its callback is passed |

## Behavior

Draft rules (core): single-select holds at most one label and re-click clears it; multi-select toggles in click order; free text never clears labels; `answeredOnly` drops untouched entries and trims notes. Submit is disabled until `isComplete`. In `plan` mode the “Chat about this” and “Skip interview” buttons appear only when `onChat` / `onSkip` is provided, so no visible control is inert.

### Moving between questions

One question is on screen at a time. Next and Back replace it; the draft survives the move. The change is announced and focused, never silent:

- The prompt is a focusable (`tabindex="-1"`) paragraph and the target after a move, so the new question is read on arrival; it is also the accessible name of the choice group (`aria-labelledby`). The first render is not focused: the host keeps initial focus.
- A polite live region (`role="status"`, visually hidden) announces `Question N of M` on every move, so the position is conveyed even when the prompt text repeats.
- The roving radio focus resets to the first choice of the new question.

### Choice semantics

- **Single-select** (`multiSelect: false`) renders `role="radiogroup"` labelled by the prompt, with each choice `role="radio"` and `aria-checked`. Roving tabindex: exactly one radio is in the tab order (the checked one, otherwise the first, otherwise the last focused). Arrow keys move focus and selection together (wrapping), Home/End jump to the ends; modifier combos are left to the browser. Re-clicking the checked radio clears it, keeping a misclick undoable — the spec keeps the clearing behavior even though it differs from a native radio group.
- **Multi-select** keeps toggle-button semantics: `role="group"` with each choice `aria-pressed`, all choices in the tab order. Space/Enter toggle; no arrow-key handling, so the labels can be picked in any order.
- The free-text field stays reachable by Tab and never changes the labels.

## Customization

Every class prop adds to the default classes; CSS cascade decides conflicting declarations. They react to changes and never create a part that would not otherwise render.

| Prop | Element |
| --- | --- |
| `class` | panel root |
| `headClass` | counter row (icon, label, mode badge, ticks) |
| `bodyClass` | current question area |
| `promptClass` | question prompt |
| `choiceClass` | every choice button |
| `notesClass` | free-text answer field |
| `footClass` | action row |

## Verification

Runtime checks for the parts a screenshot cannot prove:

1. Answer question 1, press Next: focus must land on the new prompt, the
   prompt must be read, and the live region must read `Question 2 of N`.
   Back must do the same in reverse; neither move may drop focus to `body`.
2. In a single-select question, Tab must reach the group once (one radio has
   `tabindex="0"`, the rest `-1`). Arrow Down/Right must select the next
   choice and move focus to it, wrapping at the end; Home/End must select the
   first/last. Space/Enter must toggle the focused radio, and re-activating a
   checked radio must clear it (spec exception).
3. In a multi-select question, every choice must be a tab stop with
   `aria-pressed`; Arrow keys must not change selection.
4. `role="radiogroup"` must be named by the prompt (accessible name equals
   the prompt text), and the free-text field must keep its own label.
