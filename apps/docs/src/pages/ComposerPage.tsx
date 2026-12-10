import { createSignal } from "solid-js";
import { Page, Section, SpecRow } from "../components/docs/Doc";
import ChatComposer, { type ComposerAttachment } from "@nearui/solid/chat-composer";

const TRANSCRIPT =
  "Take the Q3 campaign folder and draft a launch plan for the new pricing tiers by Friday";

const motionContract = [
  { label: "Menu open", value: "clip-path 380ms cubic-bezier(.32,.72,0,1)" },
  { label: "Menu close", value: "clip-path 260ms cubic-bezier(.4,0,.2,1)" },
  { label: "Menu items", value: "opacity 220ms / translate 360ms" },
  { label: "Hover fill", value: "190ms cubic-bezier(.25,1,.3,1)" },
  { label: "Autosize", value: "height 260ms cubic-bezier(.22,1,.36,1)" },
  { label: "Model swap", value: "460ms face morph, 520ms logo" },
  { label: "Recording swap", value: "opacity 220ms / transform 320ms" },
  { label: "Trace", value: "levels every 120ms, height 110ms" },
  { label: "Notice / goal tray", value: "opacity + translate 280ms" },
  { label: "Attachment chip", value: "scale 0.92 → 1, 260ms" },
];

export default function ComposerPage() {
  const [recording, setRecording] = createSignal(false);
  const [tray, setTray] = createSignal(true);
  const [sent, setSent] = createSignal<{ text: string; attachments: ComposerAttachment[] } | null>(null);

  return (
    <Page
      title="Chat Composer"
      lede="The first component on this system: prompt composer with model picker, voice input, attachments, plan mode, goals and app connections. Motion values measured from the reference implementation."
    >
      <Section title="Preview" note="Everything below runs on the tokens above.">
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            class="ds-ring h-7 rounded-md border border-border-strong bg-surface px-3 text-base text-ink transition-colors duration-[var(--aui-duration-instant)] hover:bg-subtle"
            onClick={() => setTray((v) => !v)}
          >
            Tray {tray() ? "on" : "off"}
          </button>
          <button
            type="button"
            class="ds-ring h-7 rounded-md border border-border-strong bg-surface px-3 text-base text-ink transition-colors duration-[var(--aui-duration-instant)] hover:bg-subtle"
            onClick={() => setRecording((v) => !v)}
          >
            Recording {recording() ? "on" : "off"}
          </button>
        </div>

        <div class="rounded-lg border border-border bg-subtle p-6">
          <ChatComposer
            tray={tray()}
            recording={recording()}
            transcript={TRANSCRIPT}
            onRecordingChange={setRecording}
            onDiscardRecording={() => setRecording(false)}
            onUseRecording={() => setRecording(false)}
            onSend={(message, files) => setSent({ text: message, attachments: files })}
          />
        </div>

        <p class="min-h-5 text-sm text-muted">
          {sent()
            ? `Sent: ${sent()!.text || "(no text)"}${
                sent()!.attachments.length > 0
                  ? ` with ${sent()!.attachments.map((file) => file.name).join(", ")}`
                  : ""
              }`
            : "Type, attach a file, open the menus, or record."}
        </p>
      </Section>

      <Section title="Motion contract" note="Each value comes from the reference, not from taste.">
        <div class="divide-y divide-border rounded-lg border border-border">
          {motionContract.map((row) => (
            <SpecRow label={row.label} value={row.value} />
          ))}
        </div>
      </Section>

      <Section title="Props">
        <ul class="space-y-2 text-base text-ink">
          <li><code class="font-mono text-sm">value</code> / <code class="font-mono text-sm">onValueChange</code> — controlled draft</li>
          <li><code class="font-mono text-sm">onSend</code> — fires with the draft text and its attachments; an attachment-only message can be sent</li>
          <li><code class="font-mono text-sm">models</code> / <code class="font-mono text-sm">model</code> / <code class="font-mono text-sm">onModelChange</code></li>
          <li><code class="font-mono text-sm">approvals</code> / <code class="font-mono text-sm">approval</code> / <code class="font-mono text-sm">onApprovalChange</code></li>
          <li><code class="font-mono text-sm">folders</code> / <code class="font-mono text-sm">folder</code> / <code class="font-mono text-sm">onFolderChange</code></li>
          <li><code class="font-mono text-sm">apps</code> / <code class="font-mono text-sm">connectedApps</code> / <code class="font-mono text-sm">onConnectedAppsChange</code></li>
          <li><code class="font-mono text-sm">attachments</code> / <code class="font-mono text-sm">onAttachmentsChange</code> — chips above the draft; pick via Add → Files or drop files anywhere on the composer</li>
          <li><code class="font-mono text-sm">goals</code> / <code class="font-mono text-sm">onGoalsChange</code> — goals tray below the draft</li>
          <li><code class="font-mono text-sm">planMode</code> / <code class="font-mono text-sm">onPlanModeChange</code> — compact plan status row in the tray</li>
          <li><code class="font-mono text-sm">recording</code> / <code class="font-mono text-sm">transcript</code> / <code class="font-mono text-sm">onRecordingChange</code></li>
          <li><code class="font-mono text-sm">tray</code> — surface behind the write area</li>
        </ul>
      </Section>
    </Page>
  );
}