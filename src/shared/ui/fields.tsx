import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { cn } from "../lib/cn";

const inputBase = "w-full rounded-xl border border-line bg-surface px-3 text-[15px] text-ink placeholder:text-muted";

interface LabeledProps {
  label: ReactNode;
  className?: string;
}

export function TextField({ label, className, ...props }: LabeledProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={cn("flex flex-col gap-1 text-[13px] font-medium text-muted", className)}>
      {label}
      <input className={cn(inputBase, "h-11")} {...props} />
    </label>
  );
}

export function TextAreaField({ label, className, ...props }: LabeledProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className={cn("flex flex-col gap-1 text-[13px] font-medium text-muted", className)}>
      {label}
      <textarea className={cn(inputBase, "resize-none py-2.5")} {...props} />
    </label>
  );
}

/** Input sin label visible: obligatorio pasar aria-label. */
export function BareInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement> & { "aria-label": string }) {
  return <input className={cn(inputBase, "h-11", className)} {...props} />;
}
