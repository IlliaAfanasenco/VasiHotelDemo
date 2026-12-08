import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function MenuItem({
  icon: Icon,
  title,
  hint,
  href,
  onClick,
  danger,
  trailing,
}: {
  icon: LucideIcon;
  title: string;
  hint?: string;
  href?: string;
  onClick?: () => void;
  danger?: boolean;
  trailing?: ReactNode;
}) {
  const cls = "flex min-h-16 w-full items-center gap-3 px-4 py-2.5 text-left active:bg-surface-muted";
  const body = (
    <>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", danger ? "bg-danger-soft text-danger" : "bg-accent-soft text-accent-strong")}>
        <Icon className="size-5" strokeWidth={1.7} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block leading-snug font-medium", danger && "text-danger")}>{title}</span>
        {hint && <span className="block text-sm text-fg-muted">{hint}</span>}
      </span>
      {trailing ?? (href || onClick ? <ChevronRight className="size-5 shrink-0 text-fg-subtle" aria-hidden /> : null)}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={cls}>
        {body}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        {body}
      </button>
    );
  }
  return <div className={cls}>{body}</div>;
}
