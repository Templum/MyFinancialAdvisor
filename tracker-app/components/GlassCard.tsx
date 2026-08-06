import { JSX } from "preact";

export interface GlassCardProps extends JSX.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export function GlassCard(props: GlassCardProps) {
  const { interactive, class: className = "", ...rest } = props;
  return (
    <div
      {...rest}
      class={`glass-card ${interactive ? "interactive" : ""} ${className}`}
    >
      {props.children}
    </div>
  );
}
