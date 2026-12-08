import { splitProps, type JSX } from "solid-js";

export type ButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
};

const buttonVariants = {
  primary: "bg-primary text-on-primary hover:opacity-90",
  secondary: "border border-control-border bg-surface text-ink hover:bg-subtle",
  ghost: "text-ink hover:bg-subtle",
  danger: "bg-danger text-on-danger hover:opacity-90",
};

const buttonSizes = {
  sm: "h-7 px-2.5 text-sm",
  md: "h-8 px-3 text-base",
  lg: "h-10 px-4 text-md",
};

export function Button(props: ButtonProps) {
  const [local, buttonProps] = splitProps(props, ["variant", "size", "loading", "class", "children", "type", "disabled"]);
  return (
    <button
      {...buttonProps}
      type={local.type ?? "button"}
      disabled={local.disabled || local.loading}
      aria-busy={local.loading || undefined}
      class={`ds-ring inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors duration-[var(--aui-duration-instant)] disabled:cursor-not-allowed ${local.loading ? "" : "disabled:opacity-50"} ${buttonVariants[local.variant ?? "primary"]} ${buttonSizes[local.size ?? "md"]} ${local.class ?? ""}`}
    >
      {local.loading && <span class="ds-spinner" aria-hidden="true" />}
      {local.children}
    </button>
  );
}

export type BadgeProps = JSX.HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  dot?: boolean;
};

const badgeTones = {
  neutral: "bg-subtle text-muted",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

export function Badge(props: BadgeProps) {
  const [local, badgeProps] = splitProps(props, ["tone", "dot", "class", "children"]);
  return (
    <span {...badgeProps} class={`inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-sm font-medium ${badgeTones[local.tone ?? "neutral"]} ${local.class ?? ""}`}>
      {local.dot && <span class="ds-badge-dot" aria-hidden="true" />}
      {local.children}
    </span>
  );
}

export type TextFieldProps = JSX.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function TextField(props: TextFieldProps) {
  const [local, inputProps] = splitProps(props, ["label", "hint", "error", "class", "id", "required"]);
  const id = local.id ?? `field-${local.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const messageId = `${id}-message`;
  return (
    <div class="grid gap-1.5">
      <label for={id} class="text-base font-medium text-ink">
        {local.label}{local.required && <span class="text-danger"> *</span>}
      </label>
      <input
        {...inputProps}
        id={id}
        required={local.required}
        aria-invalid={local.error ? "true" : undefined}
        aria-describedby={local.error || local.hint ? messageId : undefined}
        class={`ds-ring-inside h-9 min-w-0 rounded-md border ${local.error ? "border-danger" : "border-control-border"} bg-surface px-3 text-base text-ink placeholder:text-placeholder disabled:cursor-not-allowed disabled:opacity-50 ${local.class ?? ""}`}
      />
      {(local.error || local.hint) && (
        <p id={messageId} class={`text-sm ${local.error ? "text-danger" : "text-muted"}`}>
          {local.error ?? local.hint}
        </p>
      )}
    </div>
  );
}

export type CheckboxProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  description?: string;
};

export function Checkbox(props: CheckboxProps) {
  const [local, inputProps] = splitProps(props, ["label", "description", "class", "disabled"]);
  return (
    <label class={`inline-flex cursor-pointer items-start gap-2.5 ${local.disabled ? "cursor-not-allowed opacity-50" : ""} ${local.class ?? ""}`}>
      <input {...inputProps} type="checkbox" disabled={local.disabled} class="ds-checkbox mt-0.5" />
      <span class="grid gap-0.5">
        <span class="text-base font-medium text-ink">{local.label}</span>
        {local.description && <span class="text-sm text-muted">{local.description}</span>}
      </span>
    </label>
  );
}

export type SwitchProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  description?: string;
};

export function Switch(props: SwitchProps) {
  const [local, inputProps] = splitProps(props, ["label", "description", "class", "disabled"]);
  return (
    <label class={`inline-flex cursor-pointer items-center gap-3 ${local.disabled ? "cursor-not-allowed opacity-50" : ""} ${local.class ?? ""}`}>
      <input {...inputProps} type="checkbox" disabled={local.disabled} role="switch" class="ds-switch" />
      <span class="grid gap-0.5">
        <span class="text-base font-medium text-ink">{local.label}</span>
        {local.description && <span class="text-sm text-muted">{local.description}</span>}
      </span>
    </label>
  );
}

export function Card(props: { title?: string; description?: string; action?: JSX.Element; footer?: JSX.Element; children: JSX.Element; class?: string }) {
  return (
    <section class={`rounded-lg border border-border bg-surface ${props.class ?? ""}`}>
      {(props.title || props.description || props.action) && (
        <header class="flex items-start justify-between gap-4 border-b border-border px-4 py-3">
          <div class="min-w-0">
            {props.title && <h3 class="text-base font-medium text-ink">{props.title}</h3>}
            {props.description && <p class="mt-0.5 text-sm text-muted">{props.description}</p>}
          </div>
          {props.action}
        </header>
      )}
      <div class="p-4">{props.children}</div>
      {props.footer && <footer class="border-t border-border px-4 py-3">{props.footer}</footer>}
    </section>
  );
}

export function Separator(props: { label?: string; vertical?: boolean; class?: string }) {
  if (props.vertical) {
    return <span role="separator" aria-orientation="vertical" class={`mx-1 inline-block h-5 w-px bg-border ${props.class ?? ""}`} />;
  }
  if (!props.label) return <hr class={`border-0 border-t border-border ${props.class ?? ""}`} />;
  return (
    <div class={`flex items-center gap-3 text-sm text-muted ${props.class ?? ""}`} role="separator">
      <span class="h-px flex-1 bg-border" />
      <span>{props.label}</span>
      <span class="h-px flex-1 bg-border" />
    </div>
  );
}
