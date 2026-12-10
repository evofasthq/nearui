import { createMemo, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { FileText, ImageIcon } from "./icons";
import { CodeBlock } from "../code-block/CodeBlock";
export { copyText } from "../copy-button/clipboard";
import "./conversation.css";

export type MessageRole = "user" | "assistant" | "system";

export type MessageAttachment = {
  id: string;
  name: string;
  meta?: string;
  kind?: "file" | "pdf" | "image";
  src?: string;
  alt?: string;
};

export type MessageProps = {
  from: MessageRole;
  children: JSX.Element;
  class?: string;
  /** Extra classes for the inner stack that holds the message parts. */
  stackClass?: string;
};

export function Message(props: MessageProps) {
  const label = () =>
    props.from === "assistant" ? "Assistant message" : props.from === "user" ? "User message" : "System message";
  return (
    <article class={`msg ${props.class ?? ""}`} data-from={props.from} aria-label={label()}>
      <div class={`msg__stack ${props.stackClass ?? ""}`}>{props.children}</div>
    </article>
  );
}

export function MessageContent(props: { children: JSX.Element; class?: string }) {
  return <div class={`msg__content ${props.class ?? ""}`}>{props.children}</div>;
}

export function MessageActions(props: {
  children: JSX.Element;
  label?: string;
  class?: string;
  /** Keep actions visible, e.g. in a static preview. */
  persistent?: boolean;
}) {
  return (
    <div
      class={`msg__actions ${props.persistent ? "msg__actions--visible" : ""} ${props.class ?? ""}`}
      role="group"
      aria-label={props.label ?? "Message actions"}
    >
      {props.children}
    </div>
  );
}

export function MessageAction(props: {
  label: string;
  children: JSX.Element;
  class?: string;
  disabled?: boolean;
  onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
}) {
  return (
    <button
      type="button"
      class={`msg__action ${props.class ?? ""}`}
      aria-label={props.label}
      title={props.label}
      disabled={props.disabled}
      onClick={props.onClick}
    >
      {props.children}
    </button>
  );
}

export function MessageAttachments(props: { attachments: MessageAttachment[]; class?: string }) {
  return (
    <div class={`msg__attachments ${props.class ?? ""}`}>
      <For each={props.attachments}>
        {(item) => (
          <Show
            when={item.kind === "image" && item.src ? item.src : undefined}
            fallback={
              <div class="msg__attachment">
                <span class="msg__attachment-icon" aria-hidden="true">
                  {item.kind === "image" ? <ImageIcon /> : <FileText />}
                </span>
                <span class="msg__attachment-text">
                  <span class="msg__attachment-name" title={item.name} dir="auto">
                    {item.name}
                  </span>
                  <Show when={item.meta}>
                    <span class="msg__attachment-meta">{item.meta}</span>
                  </Show>
                </span>
              </div>
            }
          >
            {(src) => (
              <img
                class="msg__attachment-image"
                src={src()}
                alt={item.alt ?? item.name}
                width="72"
                height="72"
                loading="lazy"
              />
            )}
          </Show>
        )}
      </For>
    </div>
  );
}

type Block = { type: "text"; text: string } | { type: "code"; lang: string; code: string };

function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  const fence = /```([^\n]*)\n([\s\S]*?)(```|$)/g;
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = fence.exec(source))) {
    const before = source.slice(cursor, match.index);
    if (before.trim()) blocks.push({ type: "text", text: before.trim() });
    blocks.push({ type: "code", lang: match[1]!.trim(), code: match[2]!.replace(/\n$/, "") });
    cursor = fence.lastIndex;
  }
  const rest = source.slice(cursor);
  if (rest.trim()) blocks.push({ type: "text", text: rest.trim() });
  return blocks.length ? blocks : [];
}

function renderInline(text: string): JSX.Element {
  return (
    <>
      {text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g).map((part) => {
        if (part.startsWith("`") && part.endsWith("`")) {
          return <code class="msg__inline-code">{part.slice(1, -1)}</code>;
        }
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong>{part.slice(2, -2)}</strong>;
        }
        return part;
      })}
    </>
  );
}

function renderTextBlock(text: string): JSX.Element {
  const heading = /^(#{1,3})\s+([\s\S]*)$/.exec(text);
  if (heading) {
    const content = renderInline(heading[2]!);
    if (heading[1]!.length === 1) return <h2 class="msg__heading">{content}</h2>;
    if (heading[1]!.length === 2) return <h3 class="msg__heading">{content}</h3>;
    return <h4 class="msg__heading">{content}</h4>;
  }
  const lines = text.split("\n");
  if (lines.every((line) => /^\s*[-*]\s+/.test(line))) {
    return (
      <ul class="msg__list">
        <For each={lines}>
          {(line) => <li>{renderInline(line.replace(/^\s*[-*]\s+/, ""))}</li>}
        </For>
      </ul>
    );
  }
  return <p class="msg__paragraph">{renderInline(text)}</p>;
}


export function MessageResponse(props: { children: string; streaming?: boolean; class?: string }) {
  const blocks = createMemo(() => parseBlocks(props.children));
  return (
    <div
      class={`msg__response ${props.class ?? ""}`}
      data-streaming={props.streaming ? "true" : undefined}
    >
      <For each={blocks()}>
        {(block) =>
          block.type === "code" ? (
            <CodeBlock language={block.lang || "code"} code={block.code} />
          ) : (
            <For each={block.text.split(/\n{2,}/)}>
              {(paragraph) => renderTextBlock(paragraph)}
            </For>
          )
        }
      </For>
      <Show when={props.streaming && blocks().length === 0}>
        <span class="msg__caret" aria-hidden="true" />
      </Show>
    </div>
  );
}

