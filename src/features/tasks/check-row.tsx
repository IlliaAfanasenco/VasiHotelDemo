import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

/** A large tappable checklist line, used by task steps and checklists. */
export function CheckRow({
  label,
  checked,
  disabled,
  onToggle,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      onClick={onToggle}
      className="flex min-h-15 w-full items-center gap-3 px-4 py-2.5 text-left active:bg-surface-muted disabled:cursor-default"
    >
      <span
        aria-hidden
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors",
          checked ? "border-primary bg-primary text-primary-fg" : "border-border-strong",
          disabled && !checked && "border-border",
        )}
      >
        {checked && <Check className="size-4 animate-pop" strokeWidth={3} />}
      </span>
      <span className={cn("min-w-0", checked && "text-fg-subtle line-through decoration-1")}>{label}</span>
    </button>
  );
}
