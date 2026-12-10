# chat-composer

- Reference implementation: `src/components/chat-composer/ChatComposer.tsx`
- Shared logic: —
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `value / onValueChange` | controlled text value |
| `onSend?` | (value) => void, called on submit |
| `placeholder?` | string |
| `minLines? / maxLines?` | number, auto-grow bounds |
| `models? / model / onModelChange?` | model picker |
| `approvals? / approval / onApprovalChange?` | approval mode picker |
| `folders? / folder / onFolderChange?` | workspace folder picker |
| `apps? / connectedApps / onConnectedAppsChange?` | connected apps |
| `attachments? / onAttachmentsChange?` | attachment list |

## Behavior

Enter sends, Shift+Enter inserts a newline. Menus close on Escape and selection; focus returns to the editor.
