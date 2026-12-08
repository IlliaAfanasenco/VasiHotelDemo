import { AlertTriangle, Check, Inbox, Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-2 rounded-xl bg-surface/60 px-6 py-10 text-center", className)}>
      <span className="grid size-14 place-items-center rounded-full bg-accent-soft text-accent-strong">
        {icon ?? <Inbox className="size-6" aria-hidden />}
      </span>
      <p className="mt-1 font-display text-lg">{title}</p>
      {description && <p className="max-w-sm text-fg-muted">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/** Full confirmation shown after a completed action. */
export function SuccessState({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      <span className="grid size-24 animate-pop place-items-center rounded-full bg-success text-white">
        <Check className="size-12" strokeWidth={2.5} aria-hidden />
      </span>
      <h2 className="mt-3 animate-rise font-display text-3xl">{title}</h2>
      {description && <p className="max-w-sm animate-rise text-lg text-fg-muted">{description}</p>}
      {children && <div className="mt-4 flex w-full max-w-sm flex-col gap-3">{children}</div>}
    </div>
  );
}

export function LoadingState({ label = "Loading", className }: { label?: string; className?: string }) {
  return (
    <div role="status" className={cn("flex items-center justify-center gap-2 py-16 text-fg-muted", className)}>
      <Loader2 className="size-5 animate-spin" aria-hidden />
      {label}…
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  onRetry,
  className,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div role="alert" className={cn("flex flex-col items-center gap-2 rounded-xl bg-danger-soft px-6 py-10 text-center", className)}>
      <AlertTriangle className="size-7 text-danger" aria-hidden />
      <p className="font-display text-lg text-danger">{title}</p>
      {description && <p className="max-w-md text-fg-muted">{description}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-2">
          Try again
        </Button>
      )}
    </div>
  );
}
