import { For, omit } from "solid-js";
import { dynamic, type JSX } from "@solidjs/web";

export type TypographySize = "xs" | "sm" | "base" | "md" | "lg" | "xl" | "2xl" | "3xl";

const sizes: Record<TypographySize, string> = {
  xs: "text-xs",
  sm: "text-sm",
  base: "text-base",
  md: "text-md",
  lg: "text-lg",
  xl: "text-xl",
  "2xl": "text-2xl",
  "3xl": "text-3xl",
};

const headingSizes: TypographySize[] = ["3xl", "2xl", "xl", "lg", "md", "base"];

export type HeadingProps = JSX.HTMLAttributes<HTMLHeadingElement> & {
  /** Heading level, which also selects the element. Defaults to 2. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Overrides the size that the level would use. */
  size?: TypographySize;
  class?: string;
};

export function Heading(props: HeadingProps) {
  const local = props;
  const headingProps = omit(props, "level", "size", "class", "children");
  const Tag = dynamic(() => `h${local.level ?? 2}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6");
  const size = () => local.size ?? headingSizes[(local.level ?? 2) - 1];

  return (
    <Tag
      {...headingProps}
      class={`${sizes[size()]} font-semibold tracking-tight text-ink [overflow-wrap:anywhere] ${local.class ?? ""}`}
    >
      {local.children}
    </Tag>
  );
}

export type ParagraphProps = JSX.HTMLAttributes<HTMLParagraphElement> & {
  size?: TypographySize;
  tone?: "default" | "muted";
  class?: string;
};

export function Paragraph(props: ParagraphProps) {
  const local = props;
  const paragraphProps = omit(props, "size", "tone", "class", "children");
  const tone = () => (local.tone === "muted" ? "text-muted" : "text-ink");

  return (
    <p
      {...paragraphProps}
      class={`${sizes[local.size ?? "base"]} ${tone()} [overflow-wrap:anywhere] ${local.class ?? ""}`}
    >
      {local.children}
    </p>
  );
}

export type BlockquoteProps = JSX.BlockquoteHTMLAttributes<HTMLQuoteElement> & {
  /** Who said it; rendered in a cite element. */
  attribution?: string;
  class?: string;
  /** Additional class for the attribution footer. */
  citationClass?: string;
};

export function Blockquote(props: BlockquoteProps) {
  const local = props;
  const quoteProps = omit(props, "attribution", "class", "citationClass", "children");
  return (
    <blockquote
      {...quoteProps}
      class={`border-l-2 border-border-strong pl-3 text-base text-muted [overflow-wrap:anywhere] ${local.class ?? ""}`}
    >
      {local.children}
      {local.attribution && (
        <footer class={`mt-1 text-sm text-muted ${local.citationClass ?? ""}`}>
          <cite class="not-italic">— {local.attribution}</cite>
        </footer>
      )}
    </blockquote>
  );
}

export type InlineCodeProps = JSX.HTMLAttributes<HTMLElement> & {
  children: JSX.Element;
  class?: string;
};

export function InlineCode(props: InlineCodeProps) {
  const local = props;
  const codeProps = omit(props, "class", "children");
  return (
    <code
      {...codeProps}
      class={`rounded-sm bg-subtle px-1 py-0.5 font-mono text-sm text-ink [overflow-wrap:anywhere] ${local.class ?? ""}`}
    >
      {local.children}
    </code>
  );
}

export type ListProps = {
  items: JSX.Element[];
  ordered?: boolean;
  class?: string;
  /** Additional class for each list item. */
  itemClass?: string;
};

export function List(props: ListProps) {
  const Tag = dynamic(() => (props.ordered ? "ol" : "ul") as "ol" | "ul");
  return (
    <Tag
      class={`${props.ordered ? "list-decimal" : "list-disc"} space-y-1 pl-4 text-base text-ink marker:text-muted ${props.class ?? ""}`}
    >
      <For each={props.items}>
        {(item) => <li class={`pl-0.5 [overflow-wrap:anywhere] ${props.itemClass ?? ""}`}>{item}</li>}
      </For>
    </Tag>
  );
}
