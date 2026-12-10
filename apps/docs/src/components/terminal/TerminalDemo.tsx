import { createSignal, onCleanup, Show } from "solid-js";
import { Page, Section } from "../docs/Doc";
import { Button } from "../ui/button/Button";
import {
  Terminal,
  TerminalActions,
  TerminalClearButton,
  TerminalContent,
  TerminalCopyButton,
  TerminalHeader,
  TerminalStatus,
  TerminalTitle,
} from "./index";
import { parseAnsi, type AnsiSegment } from "./ansi";
const ESC = "\u001b";
const STREAM_LINES = [
  `${ESC}[36m$${ESC}[0m npm install`,
  "Installing dependencies...",
  `${ESC}[32m✓${ESC}[0m react@19.0.0`,
  `${ESC}[32m✓${ESC}[0m typescript@5.0.0`,
  `${ESC}[32m✓${ESC}[0m vite@5.0.0`,
  "",
  `${ESC}[32mDone!${ESC}[0m Installed 3 packages in 1.2s`,
];

const BASIC_OUTPUT = "npm install complete";
const ANSI_OUTPUT = [
  `${ESC}[32m✓${ESC}[0m Compiled successfully in 1.2s`,
  "",
  `${ESC}[1m${ESC}[34minfo${ESC}[0m  - Collecting page data...`,
  `${ESC}[1m${ESC}[34minfo${ESC}[0m  - Generating static pages (0/3)`,
  `${ESC}[32m✓${ESC}[0m Generated static pages (3/3)`,
  "",
  `${ESC}[1m${ESC}[33mwarn${ESC}[0m  - Using ${ESC}[1mexperimental${ESC}[0m server actions`,
  "",
  `${ESC}[36mRoute (app)${ESC}[0m                              ${ESC}[36mSize${ESC}[0m     ${ESC}[36mFirst Load JS${ESC}[0m`,
  `${ESC}[37m┌ ○ /${ESC}[0m                                    ${ESC}[32m5.2 kB${ESC}[0m   ${ESC}[32m87.3 kB${ESC}[0m`,
  `${ESC}[37m├ ○ /about${ESC}[0m                               ${ESC}[32m2.1 kB${ESC}[0m   ${ESC}[32m84.2 kB${ESC}[0m`,
  `${ESC}[37m└ ○ /contact${ESC}[0m                             ${ESC}[32m3.8 kB${ESC}[0m   ${ESC}[32m85.9 kB${ESC}[0m`,
  "",
  `${ESC}[32m✓${ESC}[0m Build completed successfully!`,
  `${ESC}[90mTotal time: 3.45s${ESC}[0m`,
].join("\n");

export function TerminalDemo() {
  const [streamOutput, setStreamOutput] = createSignal("");
  const [streaming, setStreaming] = createSignal(true);
  const [clearOutput, setClearOutput] = createSignal(
    [`${ESC}[36m$${ESC}[0m npm run build`, "Building project...", `${ESC}[32m✓${ESC}[0m Compiled successfully`, `${ESC}[32m✓${ESC}[0m Bundle size: 124kb`].join("\n"),
  );
  let streamTimer: number | undefined;

  onCleanup(() => {
    if (streamTimer !== undefined) window.clearInterval(streamTimer);
  });
  const [segments, setSegments] = createSignal<AnsiSegment[]>(parseAnsi(ANSI_OUTPUT));
  const startStream = () => {
    if (streamTimer !== undefined) window.clearInterval(streamTimer);
    setStreamOutput("");
    setStreaming(true);
    let lineIndex = 0;
    streamTimer = window.setInterval(() => {
      if (lineIndex < STREAM_LINES.length) {
        setStreamOutput((prev) => (prev ? `${prev}\n${STREAM_LINES[lineIndex]}` : STREAM_LINES[lineIndex]!));
        lineIndex++;
      } else {
        setStreaming(false);
        if (streamTimer !== undefined) window.clearInterval(streamTimer);
      }
    }, 450);
  };

  return (
    <Page
      title="Terminal"
      lede="Streaming console output with ANSI colour support, auto-scroll and copy/clear actions."
    >
      <Section title="Basic" note="Plain output with the default header (title, status, copy).">
        <Terminal output={BASIC_OUTPUT} />
      </Section>

      <Section title="Streaming" note="Lines arrive every 450ms; the cursor block and sheen bar show while streaming. Restart replays the stream.">
        <div class="space-y-3">
          <Terminal
            output={streamOutput()}
            isStreaming={streaming()}
            onClear={() => {
              setStreamOutput("");
              setStreaming(false);
            }}
          />
          <Button variant="secondary" size="sm" onClick={startStream}>
            Restart stream
          </Button>
        </div>
      </Section>

      <Section title="With clear" note="Passing onClear enables the clear button in the header.">
        <Terminal output={clearOutput()} onClear={() => setClearOutput("")} />
        <Show when={clearOutput() === ""}>
          <p class="text-sm text-muted">
            Output cleared. Press Restart on the streaming sample above to refill a terminal.
          </p>
        </Show>
      </Section>

      <Section title="ANSI colours" note="Numeric codes map onto repo palette hues; bold, dim and 90s bright grey included.">
        <div class="space-y-3">
          <Terminal output={ANSI_OUTPUT}>
            <TerminalHeader>
              <TerminalTitle>Build Output</TerminalTitle>
              <div class="ds-terminal__header-actions">
                <TerminalStatus />
                <TerminalActions>
                  <TerminalCopyButton />
                  <TerminalClearButton />
                </TerminalActions>
              </div>
            </TerminalHeader>
            <TerminalContent />
          </Terminal>
          <Button variant="secondary" size="sm" onClick={() => setSegments(parseAnsi(ANSI_OUTPUT))}>
            Re-parse ANSI
          </Button>
          <p class="text-sm text-muted">
            Parsed into {segments().length} styled segments. The pane re-colours itself when
            the shell theme changes, including subtrees pinned with data-theme.
          </p>
        </div>
      </Section>

      <Section title="Empty output" note="No lines yet: the pane keeps its height and copy stays disabled by empty value.">
        <Terminal output="" isStreaming={false} />
      </Section>

      <Section title="API">
        <p class="text-base text-ink">
          <code>Terminal</code>: output, isStreaming, autoScroll, onClear, children. Parts:{" "}
          <code>TerminalHeader</code>, <code>TerminalTitle</code>, <code>TerminalStatus</code>,{" "}
          <code>TerminalActions</code>, <code>TerminalContent</code>, <code>TerminalCopyButton</code>{" "}
          (timeout), <code>TerminalClearButton</code>.
        </p>
      </Section>
    </Page>
  );
}
