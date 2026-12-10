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
attachment list. Menus close on Escape and selection; focus returns to the
trigger that opened the menu.

The Enter contract is stated, not implied: the footer shows the shortcut
(“Enter to send, Shift+Enter for a new line.”) and the editor carries the same
words as its accessible description, so a screen-reader user hears it on
focus. Without `onSend` the composer has nothing to submit, so Enter inserts a
newline like Shift+Enter and both the footer and the description name only the
newline shortcut. The footer hint is decorative (`aria-hidden`) to avoid
announcing the sentence twice, and it collapses below a 420px container so it
never crowds the folder and apps rows; the description is unaffected.

Removing an item never drops focus to `body`. Removing an attachment focuses
the remove control of the chip that takes its place (the following one, else
the preceding one) and, when the strip empties, the editor. Removing a goal
follows the same rule; when the tray disappears with its last goal, focus goes
to the open goal field if there is one, else the tray's add control, else the
toolbar Add button. Focus is applied after the list update flushes, so the
target is the one that survived — a controlled list may remove more than the
clicked item. Closing the goal form with Escape or the add control returns
focus to the tray's add button, or the toolbar Add button when the tray goes
away with it.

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
