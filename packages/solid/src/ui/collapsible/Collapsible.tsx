import { createContext,
  createRenderEffect,
  createSignal,
  createUniqueId,
  omit,
  useContext,
  type Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./collapsible.css";

export type CollapsibleProps = {
  children: JSX.Element;
  /** Controlled open state. Omit to let the primitive own it. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** Base for the generated trigger/content ids. */
  id?: string;
  class?: string;
};

export type CollapsibleTriggerProps = Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "type" | "id" | "aria-expanded" | "aria-controls" | "onClick" | "onKeyDown"
> & {
  onClick?: (event: MouseEvent & { currentTarget: HTMLButtonElement; target: Element }) => void;
  onKeyDown?: (event: KeyboardEvent & { currentTarget: HTMLButtonElement; target: Element }) => void;
};
export type CollapsibleContentProps = Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  "id" | "hidden"
> & {
  children?: JSX.Element;
};

type CollapsibleContextValue = {
  open: Accessor<boolean>;
  disabled: Accessor<boolean>;
  triggerId: string;
  contentId: string;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  focusTrigger: () => void;
  setTriggerEl: (element: HTMLButtonElement | undefined) => void;
};

const CollapsibleContext = createContext<CollapsibleContextValue>();

export function useCollapsibleContext() {
  const context = useContext(CollapsibleContext);
  if (!context) {
    throw new Error("CollapsibleTrigger and CollapsibleContent must be used inside <Collapsible>.");
  }
  return context;
}

export function Collapsible(props: CollapsibleProps) {
  const base = props.id ?? createUniqueId();
  const triggerId = `${base}-trigger`;
  const contentId = `${base}-content`;

  const [internalOpen, setInternalOpen] = createSignal(props.defaultOpen ?? false);
  let triggerEl: HTMLButtonElement | undefined;

  const isControlled = () => props.open !== undefined;
  const open = () => (isControlled() ? Boolean(props.open) : internalOpen());
  const disabled = () => Boolean(props.disabled);

  const setOpen = (next: boolean) => {
    if (disabled() || next === open()) return;
    if (!isControlled()) setInternalOpen(next);
    props.onOpenChange?.(next);
  };

  const toggle = () => setOpen(!open());
  const focusTrigger = () => triggerEl?.focus();

  const context: CollapsibleContextValue = {
    open,
    disabled,
    triggerId,
    contentId,
    setOpen,
    toggle,
    focusTrigger,
    setTriggerEl: (element) => {
      triggerEl = element;
    },
  };

  return (
    <CollapsibleContext value={context}>
      <div
        id={props.id}
        data-state={open() ? "open" : "closed"}
        data-disabled={disabled() ? "true" : undefined}
        class={props.class}
      >
        {props.children}
      </div>
    </CollapsibleContext>
  );
}

export function CollapsibleTrigger(props: CollapsibleTriggerProps) {
  const context = useCollapsibleContext();
  const local = props;
  const buttonProps = omit(props, "class", "children", "onClick", "onKeyDown", "disabled", "ref");

  const isDisabled = () => context.disabled() || Boolean(local.disabled);

  return (
    <button
      {...buttonProps}
      ref={(element) => {
        context.setTriggerEl(element);
        const forwarded = local.ref;
        if (typeof forwarded === "function") forwarded(element);
      }}
      type="button"
      id={context.triggerId}
      disabled={isDisabled()}
      aria-expanded={(context.open() ? "true" : "false")}
      aria-controls={context.contentId}
      aria-disabled={(isDisabled() ? "true" : undefined)}
      data-state={context.open() ? "open" : "closed"}
      data-disabled={isDisabled() ? "true" : undefined}
      class={`ds-ring flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-base font-medium text-ink transition-colors duration-[var(--aui-duration-instant)] [overflow-wrap:anywhere] hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent ${local.class ?? ""}`}
      onClick={(event) => {
        if (isDisabled()) {
          event.preventDefault();
          return;
        }
        local.onClick?.(event);
        if (!event.defaultPrevented) context.toggle();
      }}
      onKeyDown={(event) => {
        local.onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === "Escape" && context.open()) {
          event.preventDefault();
          context.setOpen(false);
          context.focusTrigger();
        }
      }}
    >
      {local.children}
    </button>
  );
}

export function CollapsibleContent(props: CollapsibleContentProps) {
  const context = useCollapsibleContext();
  const local = props;
  const contentProps = omit(props, "class", "children", "role", "aria-labelledby", "ref");

  let contentEl: HTMLDivElement | undefined;

  createRenderEffect(
    () => context.open(),
    (isOpen) => {
    if (isOpen) return;
    if (typeof document === "undefined" || !contentEl) return;
    const active = document.activeElement;
    if (active instanceof Node && contentEl.contains(active)) context.focusTrigger();
    },
  );

  return (
    <div
      {...contentProps}
      ref={(element) => {
        contentEl = element;
        const forwarded = local.ref;
        if (typeof forwarded === "function") forwarded(element);
      }}
      id={context.contentId}
      role={local.role ?? "region"}
      aria-labelledby={local["aria-labelledby"] ?? context.triggerId}
      hidden={!context.open()}
      data-state={context.open() ? "open" : "closed"}
      class={`ds-collapsible-content min-w-0 text-base text-muted [overflow-wrap:anywhere] ${local.class ?? ""}`}
    >
      {local.children}
    </div>
  );
}
