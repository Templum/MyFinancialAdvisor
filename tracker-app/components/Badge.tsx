import { JSX } from "preact";

export function Badge(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span {...props} class={`badge ${props.class || ""}`}>
      {props.children}
    </span>
  );
}
