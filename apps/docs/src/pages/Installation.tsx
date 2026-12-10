import { CodeBlock } from "../components/code-block/CodeBlock";
import { Page, Section } from "../components/docs/Doc";

const install = `npm install @nearui/solid@alpha @nearui/core@alpha @nearui/tokens@alpha
npm install solid-js@^2.0.5 @solidjs/web@^2.0.5
npm install -D vite @solidjs/vite-plugin tailwindcss @tailwindcss/vite`;

const viteConfig = `import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [solid(), tailwindcss()],
});`;

const tsconfig = `{
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "@solidjs/web",
    "moduleResolution": "bundler",
    "types": ["vite/client"]
  }
}`;

const baseStyles = `@import "tailwindcss";
@import "@nearui/solid/styles.css";`;

const themedStyles = `@import "tailwindcss";
@import "@nearui/solid/styles.css";
@import "../nearui-theme.css";`;

const entry = `import { render } from "@solidjs/web";
import "./styles.css";
import App from "./App";

render(() => <App />, document.getElementById("root")!);`;

const buttonExample = `import { Button } from "@nearui/solid";

export default function App() {
  return <Button onClick={() => alert("Saved")}>Save</Button>;
}`;

export default function Installation() {
  return (
    <Page
      title="Installation"
      lede="Set up nearui in a Solid 2 application with Vite and Tailwind CSS v4. This is the only supported framework setup today."
    >
      <Section title="Release status">
        <div class="rounded-lg border border-border bg-surface p-4">
          <p class="text-base font-medium text-ink">Alpha packages are on npm</p>
          <p class="mt-2 text-sm text-muted">
            <code>@nearui/solid</code>, <code>@nearui/tokens</code>, and <code>@nearui/core</code> use the{" "}
            <code>alpha</code> dist-tag. This guide requires version <code>0.0.0-alpha.1</code> or newer;
            earlier builds do not include the stylesheet entry and theme initializer described below.
          </p>
          <p class="mt-2 text-sm text-muted">
            Check the published tags with <code>npm view @nearui/solid dist-tags</code>, and what you actually installed
            with <code>npm ls @nearui/solid</code>. Alpha packages may change APIs and appearance between releases.
          </p>
        </div>
      </Section>

      <Section
        title="Supported frameworks"
        note="Only the Solid package is published; do not assume it works in another framework."
      >
        <div class="divide-y divide-border rounded-lg border border-border">
          <div class="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <span class="text-base text-ink">Solid 2 + Vite + Tailwind CSS v4</span>
            <span class="text-sm text-muted">Supported — this guide</span>
          </div>
          <div class="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <span class="text-base text-ink">React</span>
            <span class="text-sm text-muted">Not yet supported — no package</span>
          </div>
          <div class="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <span class="text-base text-ink">Vue</span>
            <span class="text-sm text-muted">Not yet supported — no package</span>
          </div>
          <div class="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <span class="text-base text-ink">Astro</span>
            <span class="text-sm text-muted">Not supported — no integration</span>
          </div>
        </div>
        <p class="text-muted">
          React and Vue are planned, but there are no <code>@nearui/react</code> or <code>@nearui/vue</code> packages
          yet, so there is no install command for them. Astro is not supported: nearui has no Astro integration, and this
          guide does not assume an Astro adapter or Solid integration works with Solid 2. The <code>@nearui/solid</code>{" "}
          package is Solid-only.
        </p>
      </Section>

      <Section title="Before you start">
        <p class="text-muted">
          Use Node.js 20.19 or newer, or 22.12 or newer, and an existing Solid 2 application with Vite. This guide does
          not scaffold an app or upgrade a Solid 1 project; confirm <code>solid-js</code> resolves to 2.x before adding
          nearui.
        </p>
      </Section>

      <Section
        title="1. Install the packages"
        note="Install all three nearui packages from the alpha tag so their versions stay aligned."
      >
        <CodeBlock language="bash" code={install} />
        <p class="text-muted">
          <code>@nearui/solid</code> declares <code>solid-js</code> and <code>@solidjs/web</code> as peer dependencies, so
          install them explicitly. Installing <code>@nearui/core</code> and <code>@nearui/tokens</code> with the same tag
          avoids resolving a different prerelease through the dependency range.
        </p>
      </Section>

      <Section title="2. Configure Vite">
        <CodeBlock filename="vite.config.ts" language="ts" code={viteConfig} />
        <p class="text-muted">
          Use the same Solid 2 plugin and Tailwind v4 plugin in the app that builds nearui. If your project already has a
          Vite config, add both plugins instead of replacing the file.
        </p>
        <CodeBlock filename="tsconfig.json" language="json" code={tsconfig} />
        <p class="text-muted">
          TypeScript must compile JSX for Solid, not React: <code>jsx</code> stays <code>preserve</code> and{" "}
          <code>jsxImportSource</code> points at <code>@solidjs/web</code>. Keep your other compiler options.
        </p>
      </Section>

      <Section title="3. Import the stylesheet">
        <CodeBlock filename="src/styles.css" language="css" code={baseStyles} />
        <p class="text-muted">
          Import this stylesheet once from the application entry. The nearui entry loads token defaults, the Tailwind v4
          mapping, and the class sources for the components, so no extra Tailwind content configuration is needed.
        </p>
        <CodeBlock filename="src/index.tsx" language="tsx" code={entry} />
      </Section>

      <Section
        title="4. Initialize the theme"
        note="Optional, but recommended if you want to change token values."
      >
        <p class="text-muted">
          Create a local copy of the complete token template. Run this where <code>@nearui/solid</code> is installed; the
          command uses its bundled <code>nearui</code> binary.
        </p>
        <CodeBlock language="bash" code="npx nearui init" />
        <p class="text-muted">
          The command writes <code>nearui-theme.css</code> to the current directory and refuses to overwrite an existing
          file. Import it after the nearui stylesheet so its values win by cascade order. If the theme file is at the
          project root and your stylesheet is in <code>src/</code>:
        </p>
        <CodeBlock filename="src/styles.css" language="css" code={themedStyles} />
        <p class="text-muted">
          To choose a different location, run <code>npx nearui init --output src/nearui-theme.css</code>.
          The parent directory must already exist. Import the file using a path relative to your stylesheet;
          an existing file is never overwritten.
        </p>
        <p class="text-muted">
          Edit the token values in <code>nearui-theme.css</code>. nearui does not ship fonts, so provide real values for{" "}
          <code>--aui-font</code> and <code>--aui-font-mono</code>; the template's Geist names only work if your app
          loads those fonts. Activate dark tokens with <code>dark</code> or <code>data-theme="dark"</code> on an ancestor
          such as <code>html</code>. The template controls token values, not component structure or internal CSS.
        </p>
      </Section>

      <Section title="Choose a visual style">
        <p class="text-muted">
          The token stylesheet already includes Classic, Glass, Neu, and Clay. Set <code>data-style</code> on
          the root <code>html</code> element; omit it or use <code>classic</code> for the default.
        </p>
        <CodeBlock language="html" code={'<html data-style="glass">\n<!-- Use class="dark" on html for the dark variant. -->'} />
        <p class="text-muted">
          Use <code>glass</code>, <code>neu</code>, or <code>clay</code> for the other styles. Their dark variants
          require the <code>dark</code> class on <code>html</code>. Styles are page-wide; nested style overrides
          are not supported. The docs site adds its own page backgrounds, which are not included in the package.
        </p>
        <p class="text-muted">
          A complete <code>nearui-theme.css</code> generated by <code>nearui init</code> overrides the built-in
          style tokens. Remove or scope conflicting overrides if you want the built-in presets to show.
        </p>
      </Section>

      <Section title="5. Use a component">
        <CodeBlock filename="src/App.tsx" language="tsx" code={buttonExample} />
        <p class="text-muted">
          Components are exported from the package root. Per-component CSS is imported by the components themselves, so
          only the nearui stylesheet and your theme file need to be imported by the application.
        </p>
      </Section>

      <Section title="Updates">
        <p class="text-muted">
          The <code>alpha</code> dist-tag moves as new alpha builds ship. Keep your lockfile, read the release notes
          before updating, and pin an exact version if you need a fixed build. Your local theme file is not overwritten
          by package updates, but component CSS can still change appearance between alphas.
        </p>
      </Section>
    </Page>
  );
}