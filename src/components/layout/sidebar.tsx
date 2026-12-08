"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/config/brand";
import { MODULES, isActive } from "@/config/modules";
import { useSession } from "@/hooks/use-demo";
import { messages } from "@/i18n";
import { cn } from "@/lib/cn";
import { Brand } from "./brand";
import { useNavBadges } from "./use-nav-badges";

export function Sidebar() {
  const pathname = usePathname();
  const { can } = useSession();
  const badges = useNavBadges();
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col overflow-y-auto bg-ink px-3 py-5 text-ink-fg lg:flex xl:w-64">
      <div className="px-3">
        <Brand tagline />
      </div>
      <nav aria-label={messages.nav.primary} className="mt-8">
        <ul className="flex flex-col gap-0.5">
          {MODULES.filter((m) => can(m.permission)).map((m) => {
            const active = isActive(pathname, m.href);
            const Icon = m.icon;
            const badge = badges[m.id];
            return (
              <li key={m.id}>
                <Link
                  href={m.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-10 items-center gap-3 rounded-md px-3 transition-colors",
                    active ? "bg-white/10 text-ink-fg" : "text-ink-muted hover:bg-white/5 hover:text-ink-fg",
                  )}
                >
                  {active && <span aria-hidden className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-accent" />}
                  <Icon className={cn("size-[18px] shrink-0", active && "text-accent")} strokeWidth={1.7} aria-hidden />
                  <span className="flex-1">{messages.modules[m.id].label}</span>
                  {!!badge && (
                    <span className="grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] leading-5 font-medium text-ink">
                      {badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <p className="eyebrow mt-auto px-3 pt-6 text-[0.625rem] text-ink-muted">{BRAND.property}</p>
    </aside>
  );
}
