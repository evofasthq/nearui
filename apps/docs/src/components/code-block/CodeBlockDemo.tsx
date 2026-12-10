import { createSignal } from "solid-js";
import { Page, Section } from "../docs/Doc";
import { CodeBlock } from "./CodeBlock";

const samples: Record<string, { filename: string; code: string }> = {
  ts: { filename: "read-workspace.ts", code: "export async function readWorkspace(path: string) {\n  const files = await glob(path);\n  return files.map((file) => file.name);\n}" },
  python: { filename: "read_workspace.py", code: "async def read_workspace(path: str) -> list[str]:\n    files = await glob(path)\n    return [file.name for file in files]" },
  bash: { filename: "read-workspace.sh", code: "#!/usr/bin/env bash\nset -euo pipefail\nfor file in \"$1\"/*; do\n  printf '%s\\n' \"$(basename \"$file\")\"\ndone" },
};

export function CodeBlockDemo() {
  const [language, setLanguage] = createSignal("ts");
  const sample = () => samples[language()]!;
  return (
    <Page title="Code block" lede="Syntax-highlighted code with language selection, line numbers and copy.">
      <Section title="Code block" note="Select a language or copy the code.">
        <div class="space-y-4">
          <CodeBlock code={sample().code} language={language()} languages={["ts", "python", "bash"]} onLanguageChange={setLanguage} filename={sample().filename} showLineNumbers />
          <CodeBlock code={'const preview = "A long line demonstrating wrapping in a constrained conversation column.";'} language="ts" filename="preview.ts" showLineNumbers wrap maxHeight={160} />
          <CodeBlock code={"// Unknown languages remain readable.\n// No grammar is required."} language="not-a-language" filename="fallback.txt" />
        </div>
      </Section>
      <Section title="API"><p class="text-base text-ink"><code>CodeBlock</code>: code, language, filename, languages, onLanguageChange, showLineNumbers, wrap, maxHeight, copyable, onCopy, actions.</p></Section>
    </Page>
  );
}
