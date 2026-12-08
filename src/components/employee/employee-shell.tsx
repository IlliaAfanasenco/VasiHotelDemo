"use client";

import { FileText, Home, ListChecks, MessageCircle, UserRound } from "lucide-react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Brand } from "@/components/layout/brand";
import { NotificationsMenu } from "@/components/layout/notifications-menu";
import { RoleChip } from "@/components/layout/role-chip";
import { StatusBanner } from "@/components/layout/status-banner";
import { TabBar } from "@/components/layout/tab-bar";
import { isDetailRoute } from "@/config/routes";
import { useDb, useScopedData, useSession } from "@/hooks/use-demo";
import { messages } from "@/i18n";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { totalUnreadMessages } from "@/services/message-service";

/**
 * Employee Workspace: a phone-first app. Same layout on every screen size
 * (a centred column) — no sidebar, no tables, bottom tab bar for navigation.
 */
export function EmployeeShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const detail = isDetailRoute(pathname);
  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
        {messages.app.skipToContent}
      </a>
      {!detail && (
        <header className="sticky top-0 z-30 bg-ink pt-[env(safe-area-inset-top)] text-ink-fg">
          <div className="mx-auto flex min-h-16 w-full max-w-2xl items-center justify-between gap-2 px-4">
            <Brand />
            <div className="flex items-center gap-1">
              <RoleChip />
              <NotificationsMenu tone="dark" />
            </div>
          </div>
        </header>
      )}
      <StatusBanner />
      <main
        id="main"
        className={cn(
          "mx-auto w-full max-w-2xl px-4",
          detail
            ? "pt-[env(safe-area-inset-top)]"
            : "pt-5 pb-[calc(6.5rem+env(safe-area-inset-bottom))]",
        )}
      >
        {children}
      </main>
      {!detail && <EmployeeTabs />}
    </div>
  );
}

function EmployeeTabs() {
  const t = useT();
  const pathname = usePathname();
  const db = useDb();
  const { user } = useSession();
  const { tasks } = useScopedData();
  const starts = (prefix: string) => pathname.startsWith(prefix);
  return (
    <TabBar
      label={messages.nav.primary}
      items={[
        { key: "home", label: t("tabs.home"), icon: Home, href: "/", active: pathname === "/" },
        {
          key: "tasks",
          label: t("tabs.tasks"),
          icon: ListChecks,
          href: "/tasks",
          active: starts("/tasks") || starts("/checklists"),
          badge: tasks.filter((x) => x.status === "needs_rework").length,
        },
        { key: "reports", label: t("tabs.reports"), icon: FileText, href: "/reports", active: starts("/report") },
        {
          key: "chat",
          label: t("tabs.chat"),
          icon: MessageCircle,
          href: "/messages",
          active: starts("/messages"),
          badge: totalUnreadMessages(db, user.id),
        },
        {
          key: "profile",
          label: t("tabs.profile"),
          icon: UserRound,
          href: "/profile",
          active: starts("/profile") || starts("/requests") || starts("/notifications"),
        },
      ]}
    />
  );
}
