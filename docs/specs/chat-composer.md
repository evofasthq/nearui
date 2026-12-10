# chat-composer

- Reference implementation: `src/components/chat-composer/ChatComposer.tsx`
- Shared logic: —
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `value / onValueChange` | controlled text value |
| `onSend?` | `(value: string, attachments: ComposerAttachment[]) => void`, called on submit with the draft as typed and its attachments |
| `placeholder?` | string |
| `minLines? / maxLines?` | number, auto-grow bounds |
| `models? / model / onModelChange?` | model picker |
| `approvals? / approval / onApprovalChange?` | approval mode picker |
| `folders? / folder / onFolderChange?` | workspace folder picker |
| `apps? / connectedApps / onConnectedAppsChange?` | connected apps |
| `attachments? / onAttachmentsChange?` | attachment list; every picked or dropped `File` is carried on `ComposerAttachment.file` so the host can upload it |
| `recording? / onRecordingChange?` | voice state; the Voice input button renders only when `onRecordingChange` is passed |
| `onDiscardRecording? / onUseRecording?` | recording exits; each button renders only when its callback is passed |
| `approvalDocsHref?` | URL for “Learn more” in the approval menu head; the link renders only when a URL is passed |

## Behavior

Enter sends, Shift+Enter inserts a newline; Enter that confirms an IME
composition does not send. Submit is available when the draft has text or at
least one attachment, so an attachment-only message can be sent, and is
disabled when no `onSend` is passed; sending clears the draft and the
attachment list. Menus close on Escape and
selection; focus returns to the editor.

Menu keyboard model: opening a menu focuses its panel and shows the active
row. Arrow keys, Home and End move the active row and scroll it into view;
Enter and Space choose it. Option ids are unique per menu instance and
independent of the visible label, and the active row is announced through
`aria-activedescendant`. A list that changes while the menu is open keeps
ids and the active index aligned with the current row positions.

The draft field shows an inset focus ring (`--aui-focus`) while the textarea
has keyboard focus (`:focus-visible`); the textarea itself draws no outline.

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
