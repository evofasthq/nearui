import { splitProps, type JSX } from "solid-js";

export type LinkVariant = "default" | "muted" | "danger" | "inherit";
export type LinkSize = "sm" | "md" | "lg";
export type LinkUnderline = "always" | "hover" | "none";

export type LinkProps = Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  variant?: LinkVariant;
  size?: LinkSize;
  underline?: LinkUnderline;
  external?: boolean;
};

const variants: Record<LinkVariant, string> = {
  default: "text-info",
  muted: "text-muted hover:text-ink",
  danger: "text-danger",
  inherit: "text-inherit",
};

const sizes: Record<LinkSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-md",
};

const underlines: Record<LinkUnderline, string> = {
  always: "underline decoration-1 underline-offset-2",
  hover: "underline-offset-2 hover:underline hover:decoration-1",
  none: "no-underline",
};

export function Link(props: LinkProps) {
  const [local, anchorProps] = splitProps(props, [
    "href",
    "variant",
    "size",
    "underline",
    "external",
    "class",
    "children",
    "target",
    "rel",
    "ref",
  ]);

  const target = () => local.target ?? (local.external ? "_blank" : undefined);

  // A new tab must never hand the opener over or leak the referrer.
  const rel = () => {
    if (target() !== "_blank") return local.rel;
    const tokens = new Set(
      (local.rel ?? "")
        .split(/\s+/)
        .filter((token) => token && token.toLowerCase() !== "opener")
        .map((token) => token.toLowerCase()),
    );
    tokens.add("noopener");
    tokens.add("noreferrer");
    return [...tokens].join(" ");
  };

  return (
    <a
      {...anchorProps}
      ref={local.ref}
      href={local.href}
      target={target()}
      rel={rel()}
      class={`ds-ring inline rounded-sm transition-colors duration-[var(--aui-duration-instant)] [overflow-wrap:anywhere] ${variants[local.variant ?? "default"]} ${sizes[local.size ?? "md"]} ${underlines[local.underline ?? "hover"]} ${local.class ?? ""}`}
    >
      {local.children}
    </a>
  );
}
