import type { ComponentChildren } from "preact";

export interface ButtonProps {
  id?: string;
  onClick?: () => void;
  children?: ComponentChildren;
  disabled?: boolean;
  variant?: "primary" | "secondary";
  class?: string;
}

export function Button(props: ButtonProps) {
  const { variant = "primary", class: className = "", ...rest } = props;
  const btnClass = variant === "primary" ? "btn-primary" : "btn-secondary";

  return (
    <button
      {...rest}
      class={`${btnClass} ${className}`}
    />
  );
}
