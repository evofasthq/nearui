# conversation

- Reference implementation: `src/components/conversation/Conversation.tsx`
- Shared logic: —
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `children*` | message list content |
| `autoScroll?` | boolean. Stick to bottom on new content |
| `particles?` | boolean, ambient effect |
| `threshold?` | number, px from bottom considered at-bottom |

## Behavior

At-bottom state gates auto-scroll: once the user scrolls up, new content does not yank the view.
