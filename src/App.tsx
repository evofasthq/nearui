import { createSignal } from "solid-js";
import ChatComposer from "./components/chat-composer/ChatComposer";

const TRANSCRIPT =
  "Take the Q3 campaign folder and draft a launch plan for the new pricing tiers by Friday";

export default function App() {
  const [recording, setRecording] = createSignal(false);
  const [tray, setTray] = createSignal(true);
  const [sent, setSent] = createSignal<string | null>(null);
  const [theme, setTheme] = createSignal<"dark" | "light">("dark");

  return (
    <main class="mx-auto max-w-4xl px-6 py-20">
      <header class="mb-10 flex items-end justify-between gap-6">
        <div>
          <h1 class="text-2xl font-semibold tracking-tight text-fg">Chat Composer</h1>
          <p class="mt-1 text-sm text-muted">
            Solid + Tailwind v4 port of affectUI's chat-composer. Motion values measured from
            the original.
          </p>
        </div>
        <div class="flex shrink-0 gap-2">
          <button
            type="button"
            class="rounded-lg border border-border px-3 py-1.5 text-sm text-fg"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          >
            {theme() === "dark" ? "Light" : "Dark"}
          </button>
          <button
            type="button"
            class="rounded-lg border border-border px-3 py-1.5 text-sm text-fg"
            onClick={() => setTray((t) => !t)}
          >
            Tray {tray() ? "on" : "off"}
          </button>
        </div>
      </header>

      <div
        data-theme={theme()}
        class="relative flex min-h-105 items-center justify-center rounded-2xl border border-border p-8"
        style={{ background: theme() === "dark" ? "#0c0c0d" : "#fafafa" }}
      >
        <div class="w-full max-w-140">
          <ChatComposer
            tray={tray()}
            recording={recording()}
            transcript={TRANSCRIPT}
            onRecordingChange={setRecording}
            onDiscardRecording={() => setRecording(false)}
            onUseRecording={() => setRecording(false)}
            onSend={(message) => setSent(message)}
            onAddSelect={(id) => id === "folder" && setRecording(false)}
          />
        </div>
      </div>

      <p class="mt-4 min-h-6 text-sm text-muted">
        {sent() ? `Sent: ${sent()}` : "Type, open the menus, or record."}
      </p>
    </main>
  );
}