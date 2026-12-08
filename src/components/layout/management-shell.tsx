"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isDetailRoute } from "@/config/routes";
import { messages } from "@/i18n";
import { cn } from "@/lib/cn";
import { BottomNav } from "./bottom-nav";
import { Header } from "./header";
import { NavSheet } from "./nav-sheet";
import { Sidebar } from "./sidebar";
import { StatusBanner } from "./status-banner";

/** Management Workspace: sidebar + toolbar on desktop, bottom nav + sheet on phones. */
export function ManagementShell({ children }: { children: ReactNode }) {
  const detail = isDetailRoute(usePathname());
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
        {messages.app.skipToContent}
      </a>
      <div className="flex min-h-dvh">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header hideOnPhone={detail} />
          <StatusBanner />
          <main
            id="main"
            className={cn(
              "mx-auto w-full max-w-7xl flex-1 px-4 md:px-6 lg:px-8 lg:pt-2 lg:pb-10",
              detail
                ? "pt-[env(safe-area-inset-top)]"
                : "pt-5 pb-[calc(6.5rem+env(safe-area-inset-bottom))]",
            )}
          >
            {children}
          </main>
        </div>
      </div>
      {!detail && <BottomNav />}
      <NavSheet />
    </>
  );
}
