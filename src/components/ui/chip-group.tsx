"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface ChipOption {
  value: string;
  label: string;
  icon?: ReactNode;
}

/**
 * Large single-choice buttons (native radios underneath, so arrow keys and
 * screen readers work). Replaces typing and dropdowns on phones.
 */
export function ChipGroup({
  legend,
  options,
  value,
  onChange,
  error,
}: {
  legend: string;
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-base font-medium">{legend}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 text-center text-base leading-tight ring-1 ring-inset transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-strong lg:min-h-12 lg:text-[0.9375rem]",
              value === o.value
                ? "bg-primary font-medium text-primary-fg ring-primary"
                : "bg-surface text-fg ring-border hover:ring-border-strong",
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.icon}
            {o.label}
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
