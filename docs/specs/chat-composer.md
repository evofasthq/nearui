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

## Customization

Every class prop adds to the default classes; CSS cascade decides conflicting declarations. They react to changes and never create a part that would not otherwise render.

| Prop | Element |
| --- | --- |
| `class` | composer root |
| `bodyClass` | drop surface that holds the draft |
| `planClass` | plan-mode banner |
| `attachmentsClass` | attachment strip |
| `fieldClass` | draft field wrapper |
| `inputClass` | editor textarea, also applied to the hidden measuring mirror so autosize stays accurate |
| `toolsClass` | toolbar row (approval, model, voice, send) |
| `goalsClass` | goals tray |
| `footClass` | footer row (folder, connected apps) |
| `dropClass` | drag-and-drop overlay |
| `menuClass` | surface of every popover menu the composer opens |
