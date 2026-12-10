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
| `onChat? / onSkip?` | optional exits |

## Behavior

Draft rules (core): single-select holds at most one label and re-click clears it; multi-select toggles in click order; free text never clears labels; `answeredOnly` drops untouched entries and trims notes. Submit is disabled until `isComplete`.
