import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Titled block of a screen, with an optional "see all" link or custom action. */
export function Section({
  title,
  count,
  href,
  linkLabel,
  action,
  children,
  className,
}: {
  title: string;
  count?: number;
  href?: string;
  linkLabel?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn("min-w-0", className)}>
      <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
        <h2 id={id} className="font-display text-xl leading-tight">
          {title}
          {count !== undefined && count > 0 && (
            <span className="ml-2 align-middle font-sans text-sm text-fg-subtle tabular-nums">{count}</span>
          )}
        </h2>
        {href ? (
          <Link
            href={href}
            className="-my-2 inline-flex min-h-12 shrink-0 items-center gap-1 text-sm font-medium text-accent-strong hover:underline"
          >
            {linkLabel}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        ) : (
          action
        )}
      </div>
      {children}
    </section>
  );
}
