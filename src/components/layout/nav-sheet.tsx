"use client";

import { RotateCcw, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Modal } from "@/components/ui";
import { MODULES, isActive } from "@/config/modules";
import { useSession } from "@/hooks/use-demo";
import { messages } from "@/i18n";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { useUiStore } from "@/stores/ui-store";
import { useNavBadges } from "./use-nav-badges";

/** "More" on phones: every section as a large tile, within thumb reach. */
export function NavSheet() {
  const t = useT();
  const pathname = usePathname();
  const { can } = useSession();
  const badges = useNavBadges();
  const open = useUiStore((s) => s.menuOpen);
  const setOpen = useUiStore((s) => s.setMenuOpen);
  const setReset = useUiStore((s) => s.setResetConfirmOpen);
  const close = () => setOpen(false);
  const entries = [
    ...MODULES.filter((m) => can(m.permission)).map((m) => ({
      href: m.href,
      icon: m.icon,
      label: messages.modules[m.id].label,
      badge: badges[m.id],
    })),
    { href: "/profile", icon: UserRound, label: t("profile.title"), badge: 0 },
  ];

  return (
    <Modal open={open} onClose={close} title={messages.nav.all}>
      <ul className="grid grid-cols-3 gap-2">
        {entries.map(({ href, icon: Icon, label, badge }) => (
          <li key={href}>
            <Link
              href={href}
              onClick={close}
              aria-current={isActive(pathname, href) ? "page" : undefined}
              className={cn(
                "relative flex min-h-22 flex-col items-center justify-center gap-2 rounded-xl px-1 text-center text-sm leading-tight",
                isActive(pathname, href) ? "bg-ink text-ink-fg" : "bg-surface shadow-sm",
              )}
            >
              <Icon className="size-6" strokeWidth={1.6} aria-hidden />
              {label}
              {!!badge && (
                <span className="absolute top-2 right-2 grid min-w-5 place-items-center rounded-full bg-danger px-1 text-[11px] leading-5 text-white">
                  {badge}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => {
          close();
          setReset(true);
        }}
        className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 text-fg-muted"
      >
        <RotateCcw className="size-4" aria-hidden />
        {t("shell.resetDemo")}
      </button>
    </Modal>
  );
}
