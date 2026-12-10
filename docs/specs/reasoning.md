# reasoning

- Reference implementation: `src/components/reasoning/Reasoning.tsx`
- Shared logic: —
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `children*` | reasoning content |
| `status?` | `streaming` \| `completed` |
| `isStreaming?` | boolean |
| `label? / streamingLabel? / completedLabel?` | heading text per state |
| `duration?` | number, ms shown when completed |
| `open? / defaultOpen? / onOpenChange?` | disclosure control |

## Behavior

Streaming state shows the live label with the twinkle pattern; completed shows duration. Auto-opens while streaming by default.

The streaming shimmer and the in-progress spinner run a finite loop (about 4 seconds), then hold still. The label text, `role="status"` text and `aria-busy` keep the streaming state visible without motion.

## Customization

Every class prop adds to the default classes; CSS cascade decides conflicting declarations. They react to changes and never create a part that would not otherwise render.

| Prop | Element |
| --- | --- |
| `Reasoning`: `class` | reasoning root |
| `Reasoning`: `triggerClass` | disclosure trigger |
| `Reasoning`: `panelClass` | reasoning panel |
| `Reasoning`: `contentClass` | content wrapper inside the panel |
| `ChainOfThought`: `class` | chain-of-thought section |
| `ChainOfThought`: `headerClass` | heading trigger |
| `ChainOfThought`: `panelClass` | step list panel |
| `ChainOfThought`: `stepClass` | every step list item |
| `ChainOfThought`: `stepBodyClass` | every step body |
