import { createContext, useContext } from "solid-js";

/** Code shared by every Snippet part. Keep parts composable like the Vue original. */
export type SnippetContextValue = {
  code: () => string;
};

const SnippetContext = createContext<SnippetContextValue>();

export function useSnippetContext(componentName: string): SnippetContextValue {
  const context = useContext(SnippetContext);
  if (!context) throw new Error(`${componentName} must be used within Snippet.`);
  return context;
}

export { SnippetContext };
