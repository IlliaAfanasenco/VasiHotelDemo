import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Quiet raised surface: no hard border, soft warm shadow. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-xl bg-surface shadow-sm", className)} {...props} />;
}

/** A group of rows on one surface, separated by hairlines. */
export function ListCard({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      className={cn("divide-y divide-border overflow-hidden rounded-xl bg-surface shadow-sm", className)}
      {...props}
    />
  );
}
