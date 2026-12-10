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
