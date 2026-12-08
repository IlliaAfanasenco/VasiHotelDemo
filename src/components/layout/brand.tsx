import Image from "next/image";
import { BRAND } from "@/config/brand";
import { messages } from "@/i18n";
import { cn } from "@/lib/cn";

/** The hotel's white wordmark — place it on dark (ink) or photo surfaces only. */
export function Brand({ className, tagline }: { className?: string; tagline?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <Image
        src={BRAND.logo.src}
        width={BRAND.logo.width}
        height={BRAND.logo.height}
        alt={messages.app.name}
        priority
        unoptimized
        className="h-11 w-auto shrink-0"
      />
      {tagline && (
        <span className="eyebrow border-l border-white/20 pl-3 text-[0.625rem] leading-relaxed text-ink-muted">
          {messages.app.tagline}
        </span>
      )}
    </span>
  );
}
