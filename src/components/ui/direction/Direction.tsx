import { splitProps, type JSX } from "solid-js";

export type DirectionProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "dir"> & {
  dir: "ltr" | "rtl";
  children: JSX.Element;
};

export function Direction(props: DirectionProps) {
  const [local, divProps] = splitProps(props, ["dir", "class", "children"]);
  return (
    <div {...divProps} dir={local.dir} class={local.class}>
      {local.children}
    </div>
  );
}
