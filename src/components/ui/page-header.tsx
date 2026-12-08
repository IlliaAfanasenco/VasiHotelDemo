import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-3 lg:mb-7">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2 text-accent-strong">{eyebrow}</p>}
        <h1 className="font-display text-[1.75rem] leading-tight lg:text-[2.125rem]">{title}</h1>
        {description && <p className="mt-1 max-w-prose text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}
