import { Page, Section } from "../docs/Doc";
import { ToolCall } from "./ToolCall";

export function ToolCallDemo() {
  return (
    <Page title="Tool call" lede="Tool execution states and expandable input, output and error details.">
      <Section title="Tool calls" note="Expand a row to inspect or copy its details.">
        <div class="space-y-3">
          <ToolCall name="read_file" title="Read file" description="src/components/code-block/CodeBlock.tsx" status="success" durationMs={38} input={{ path: "src/components/code-block/CodeBlock.tsx", limit: 200 }} output="export function CodeBlock(props: CodeBlockProps) { ... }" defaultOpen />
          <ToolCall name="web_search" title="Search the web" description="SolidJS control flow primitives" status="running" input={{ query: "SolidJS Show Switch Match" }} />
          <ToolCall name="run_command" title="Run command" description="npm test" status="error" durationMs={1240} input={{ command: "npm test" }} error={{ code: "ENOENT", message: "No test files found." }} />
          <ToolCall name="edit_file" title="Edit file" status="cancelled" durationMs={4200} input={{ path: "src/components/tool-call/ToolCall.tsx" }} copyable={false} />
        </div>
      </Section>
      <Section title="API"><p class="text-base text-ink"><code>ToolCall</code>: name, status, input, output, error, durationMs, open, defaultOpen, onOpenChange.</p></Section>
    </Page>
  );
}
