import { defineConfig, type Plugin } from "vite";
import solid from "@solidjs/vite-plugin";
import { copyFileSync, globSync, mkdirSync } from "node:fs";
import { dirname, relative } from "node:path";

// Copy each component CSS next to its compiled JS so consumers can import
// component styles individually. Vite lib mode would otherwise bundle all
// CSS into one file and drop the per-module imports.
function copyCss(): Plugin {
  return {
    name: "nearui-copy-css",
    closeBundle() {
      for (const file of globSync("src/**/*.css")) {
        const dest = relative("src", file).replace(/\.css$/, ".css");
        mkdirSync(dirname(`dist/${dest}`), { recursive: true });
        copyFileSync(file, `dist/${dest}`);
      }
    },
  };
}
function entries(pattern: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const file of globSync(pattern)) {
    const key = relative("src", file).replace(/\.(tsx|ts)$/, "");
    out[key] = file;
  }
  return out;
}

export default defineConfig({
  plugins: [solid(), copyCss()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: {
        index: "src/index.ts",
        ...entries("src/ui/**/index.ts"),
        ...entries("src/ui/*/*.tsx"),
        ...entries("src/**/index.ts"),
        ...entries("src/**/*.tsx"),
      },
      formats: ["es"],
    },
    rollupOptions: {
      // CSS stays a real side-effect import in every module (the default
      // lib behavior replaces it with an empty-css comment, so component
      // styles never reach consumers).
      external: (id: string) =>
        id.endsWith(".css") ||
        (!id.startsWith(".") && !id.startsWith("/") && !/^[a-zA-Z]:/.test(id)),
      output: {
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: "[name].js",
      },
    },
  },
});
