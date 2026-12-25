import type { ButtonHTMLAttributes, Ref } from "react";
import { cn } from "../lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "success" | "accent" | "gym" | "danger" | "link";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-inverse text-inverse-ink border border-inverse hover:opacity-90",
  secondary: "bg-surface text-ink border border-line hover:bg-surface-muted",
  ghost: "bg-transparent text-ink border border-transparent hover:bg-surface-muted",
  success: "bg-ok text-white border border-ok hover:opacity-90",
  accent: "bg-accent text-white border border-accent hover:opacity-90",
  gym: "bg-gym text-bg border border-gym hover:opacity-90",
  danger: "bg-danger text-white border border-danger hover:opacity-90",
  link: "bg-transparent text-accent border border-transparent px-0 hover:underline",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-3.5 text-sm",
  lg: "min-h-13 px-4 text-base",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: Ref<HTMLButtonElement>;
  variant?: Variant;
  size?: Size;
}

export function Button({ variant = "secondary", size = "md", className, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-[background-color,opacity,transform] duration-150 active:scale-[0.97] disabled:opacity-50 cursor-pointer",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
