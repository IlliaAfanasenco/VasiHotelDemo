import { Loader2 } from "lucide-react";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "inverse" | "accent";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-medium tracking-[0.01em] transition-[background-color,transform,opacity] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-fg hover:bg-primary-hover",
  secondary: "bg-surface text-fg ring-1 ring-inset ring-border-strong hover:bg-surface-muted",
  ghost: "text-fg-muted hover:bg-surface-muted hover:text-fg",
  danger: "bg-danger text-white hover:opacity-90",
  /** For use on dark or coloured surfaces. */
  inverse: "bg-ink-fg text-ink hover:bg-white",
  accent: "bg-accent text-ink hover:brightness-105",
};
const sizes: Record<ButtonSize, string> = {
  // Touch targets are >= 44–48px on phones and tighten from the lg breakpoint.
  sm: "min-h-11 px-3.5 text-sm lg:min-h-9",
  md: "min-h-12 px-5 text-base lg:min-h-10 lg:px-4 lg:text-[0.9375rem]",
  lg: "min-h-14 px-6 text-lg lg:min-h-12 lg:text-base",
};

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export interface ButtonProps extends ComponentProps<"button">, StyleProps {
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

/** A link that looks like a button. */
export function LinkButton({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}

/** Square icon-only button; `label` is required for accessibility. */
export function IconButton({
  label,
  className,
  children,
  variant = "ghost",
  type = "button",
  ...props
}: Omit<ButtonProps, "size"> & { label: string }) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(base, variants[variant], "size-12 shrink-0 lg:size-10", className)}
      {...props}
    >
      {children}
    </button>
  );
}
