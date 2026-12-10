import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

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
  always:
    "bg-[linear-gradient(currentcolor,currentcolor)] bg-[position:0_96%] bg-[size:100%_1px] bg-no-repeat",
  hover:
    "bg-[linear-gradient(currentcolor,currentcolor)] bg-[position:0_96%] bg-[size:0%_1px] bg-no-repeat transition-[background-size,color] duration-[var(--aui-duration-quick)] ease-[var(--aui-ease)] hover:bg-[size:100%_1px] [@media(hover:none)]:bg-[size:100%_1px] motion-reduce:transition-none",
  none: "no-underline",
};

export function Link(props: LinkProps) {
  const local = props;
  const anchorProps = omit(props, "href", "variant", "size", "underline", "external", "class", "children", "target", "rel", "ref");

  const target = () => local.target ?? (local.external ? "_blank" : undefined);

  // A new tab must never hand the opener over or leak the referrer.
  const rel = () => {
    if (target() !== "_blank") return typeof local.rel === "string" ? local.rel : undefined;
    const tokens = new Set(
      (typeof local.rel === "string" ? local.rel : "")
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
      class={`ds-ring inline rounded-sm transition-colors duration-[var(--aui-duration-instant)] [overflow-wrap:anywhere] active:opacity-70 ${variants[local.variant ?? "default"]} ${sizes[local.size ?? "md"]} ${underlines[local.underline ?? "hover"]} ${typeof local.class === "string" ? local.class : ""}`}
    >
      {local.children}
    </a>
  );
}
