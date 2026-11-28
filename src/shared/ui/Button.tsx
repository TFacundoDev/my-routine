import type { ButtonHTMLAttributes } from "react";
import { cn } from "../lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "success" | "accent" | "danger" | "link";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-inverse text-inverse-ink border border-inverse",
  secondary: "bg-surface text-ink border border-line",
  ghost: "bg-transparent text-ink border border-transparent",
  success: "bg-ok text-white border border-ok",
  accent: "bg-accent text-white border border-accent",
  danger: "bg-danger text-white border border-danger",
  link: "bg-transparent text-accent border border-transparent px-0",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-3.5 text-sm",
  lg: "min-h-13 px-4 text-base",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant = "secondary", size = "md", className, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:opacity-50 cursor-pointer",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
