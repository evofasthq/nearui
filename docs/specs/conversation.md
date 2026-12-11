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
| `followKey?` | unknown. Changing it jumps to the newest turn |
| `label?` | string. Accessible name of the scrollable log, default "Conversation" |

## Behavior

At-bottom state gates auto-scroll: once the user scrolls up, new content does not yank the view.

Following is animated by easing the viewport 30% of the remaining distance per frame. Under `prefers-reduced-motion: reduce`, following still happens but jumps straight to the newest content on each mutation, and switching the preference on mid-stream cancels any running follow and lands at the bottom immediately. The particle field stays off in that mode.

The streaming caret blinks five times, then stays solid while the response is still streaming.

## Customization

Every class prop adds to the default classes; CSS cascade decides conflicting declarations. They react to changes and never create a part that would not otherwise render.

| Prop | Element |
| --- | --- |
| `Conversation`: `class` | conversation root |
| `Conversation`: `viewportClass` | scrollable viewport (`role="log"`) |
| `Message`: `class` | message article |
| `Message`: `stackClass` | inner stack holding the message parts |
| `ConversationContent`, `ConversationScrollButton`, `ConversationEmptyState`, `MessageContent`, `MessageActions`, `MessageAction`, `MessageAttachments`, `MessageResponse` | each accepts `class` for its own element |

The particle canvas and the scroll overlay are decorative hosts with no public parts; style them through the conversation root.
