import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export type DirectionProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "dir"> & {
  dir: "ltr" | "rtl";
  children: JSX.Element;
};

export function Direction(props: DirectionProps) {
  const local = props;
  const divProps = omit(props, "dir", "class", "children");
  return (
    <div {...divProps} dir={local.dir} class={local.class}>
      {local.children}
    </div>
  );
}
