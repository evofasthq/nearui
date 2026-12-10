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
