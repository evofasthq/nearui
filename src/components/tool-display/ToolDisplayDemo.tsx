import { Page, Section } from "../docs/Doc";
import { CodeBlock } from "./CodeBlock";
import { ToolCall } from "./ToolCall";

const READ_SAMPLE = `export async function readWorkspace(path: string) {
  const files = await glob(path);
  return files.map((file) => file.name);
}`;

const LONG_SAMPLE = `const preview = "A deliberately long line that shows the difference between horizontal scrolling and wrapped code in a constrained column of the conversation surface.";`;

export function ToolDisplayDemo() {
  return (
    <Page
      title="Tool Display"
      lede="Code blocks and tool-call cards for agent transcripts. Both read the shared --aui-* tokens and own their scoped CSS."
    >
      <Section title="Code block" note="Copy is real: the exact code string is written to the clipboard.">
        <div class="space-y-4">
          <CodeBlock code={READ_SAMPLE} language="ts" filename="read-workspace.ts" />
          <CodeBlock
            code={LONG_SAMPLE}
            language="ts"
            showLineNumbers
            wrap
            maxHeight={160}
            ariaLabel="Wrapped code sample"
          />
        </div>
      </Section>

      <Section title="Tool calls" note="Expand a row; input, output and errors can each be copied.">
        <div class="space-y-3">
          <ToolCall
            name="read_file"
            title="Read file"
            description="src/components/tool-display/CodeBlock.tsx"
            status="success"
            durationMs={38}
            input={{ path: "src/components/tool-display/CodeBlock.tsx", limit: 200 }}
            output={READ_SAMPLE}
            defaultOpen
          />
          <ToolCall
            name="web_search"
            title="Search the web"
            description="SolidJS control flow primitives"
            status="running"
            input={{ query: "SolidJS Show Switch Match", recency: "month" }}
          />
          <ToolCall
            name="run_command"
            title="Run command"
            description="npm test -- tool-display"
            status="error"
            durationMs={1240}
            input={{ command: "npm test", cwd: "src/components/tool-display" }}
            error={{
              code: "ENOENT",
              message: "No test files found in src/components/tool-display.",
            }}
          />
          <ToolCall
            name="edit_file"
            title="Edit file"
            status="cancelled"
            durationMs={4200}
            input={{ path: "src/components/tool-display/ToolCall.tsx", patch: "..." }}
            copyable={false}
          />
        </div>
      </Section>

      <Section title="API" note="Consumer data only; no internal transcript store.">
        <ul class="space-y-2 text-base text-ink">
          <li>
            <code class="font-mono text-sm">CodeBlock</code> —{" "}
            <code class="font-mono text-sm">code</code>,{" "}
            <code class="font-mono text-sm">language</code>,{" "}
            <code class="font-mono text-sm">filename</code>,{" "}
            <code class="font-mono text-sm">showLineNumbers</code>,{" "}
            <code class="font-mono text-sm">wrap</code>,{" "}
            <code class="font-mono text-sm">maxHeight</code>,{" "}
            <code class="font-mono text-sm">copyable</code>,{" "}
            <code class="font-mono text-sm">onCopy</code>,{" "}
            <code class="font-mono text-sm">actions</code>
          </li>
          <li>
            <code class="font-mono text-sm">ToolCall</code> —{" "}
            <code class="font-mono text-sm">name</code>,{" "}
            <code class="font-mono text-sm">status</code>,{" "}
            <code class="font-mono text-sm">input</code>,{" "}
            <code class="font-mono text-sm">output</code>,{" "}
            <code class="font-mono text-sm">error</code>,{" "}
            <code class="font-mono text-sm">durationMs</code>,{" "}
            <code class="font-mono text-sm">open</code> /{" "}
            <code class="font-mono text-sm">defaultOpen</code> /{" "}
            <code class="font-mono text-sm">onOpenChange</code>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
