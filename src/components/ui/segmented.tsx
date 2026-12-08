"use client";

import { cn } from "@/lib/cn";

export interface Segment<T extends string> {
  id: T;
  label: string;
  count?: number;
}

/** Single-choice filter. Wraps onto a second line rather than scrolling. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T;
  options: Array<Segment<T>>;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.id)}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-base transition-colors lg:min-h-9 lg:text-sm",
              active ? "bg-ink text-ink-fg" : "bg-surface text-fg-muted shadow-sm hover:text-fg",
            )}
          >
            {o.label}
            {o.count !== undefined && (
              <span className={cn("text-sm tabular-nums", active ? "text-accent" : "text-fg-subtle")}>{o.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
