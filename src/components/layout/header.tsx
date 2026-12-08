"use client";

import { cn } from "@/lib/cn";
import { formatLongDate } from "@/lib/format";
import { Brand } from "./brand";
import { NotificationsMenu } from "./notifications-menu";
import { ProfileMenu } from "./profile-menu";
import { RoleChip } from "./role-chip";

/** Dark brand bar on phones; light toolbar beside the sidebar from `lg`. */
export function Header({ hideOnPhone }: { hideOnPhone?: boolean }) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 bg-ink pt-[env(safe-area-inset-top)] text-ink-fg lg:bg-canvas/95 lg:text-fg lg:backdrop-blur",
        hideOnPhone && "hidden lg:block",
      )}
    >
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-2 px-4 md:px-6 lg:px-8">
        <div className="lg:hidden">
          <Brand />
        </div>
        <p className="eyebrow hidden text-fg-subtle lg:block">{formatLongDate(new Date())}</p>
        <div className="flex items-center gap-1 lg:gap-2">
          {/* Wrappers, because the controls set their own `display`. */}
          <span className="flex items-center gap-1 lg:hidden">
            <RoleChip />
            <NotificationsMenu tone="dark" />
          </span>
          <span className="hidden items-center gap-2 lg:flex">
            <RoleChip tone="light" />
            <NotificationsMenu />
          </span>
          <span className="hidden lg:block">
            <ProfileMenu />
          </span>
        </div>
      </div>
    </header>
  );
}
