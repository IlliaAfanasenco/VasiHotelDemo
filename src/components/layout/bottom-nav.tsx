"use client";

import { CheckSquare, Home, Inbox, LayoutGrid, MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { isActive } from "@/config/modules";
import { messages } from "@/i18n";
import { useUiStore } from "@/stores/ui-store";
import { TabBar } from "./tab-bar";
import { useNavBadges } from "./use-nav-badges";

/** Phone navigation for the Management Workspace. */
export function BottomNav() {
  const pathname = usePathname();
  const badges = useNavBadges();
  const setMenuOpen = useUiStore((s) => s.setMenuOpen);
  const primary = [
    { key: "home", label: messages.nav.home, icon: Home, href: "/" },
    { key: "tasks", label: messages.modules.tasks.label, icon: CheckSquare, href: "/tasks", badge: badges.tasks },
    { key: "requests", label: messages.modules.requests.label, icon: Inbox, href: "/requests", badge: badges.requests },
    { key: "messages", label: messages.nav.chat, icon: MessageCircle, href: "/messages", badge: badges.messages },
  ].map((item) => ({ ...item, active: isActive(pathname, item.href) }));

  return (
    <TabBar
      label={messages.nav.primary}
      className="lg:hidden"
      items={[
        ...primary,
        {
          key: "more",
          label: messages.nav.more,
          icon: LayoutGrid,
          active: !primary.some((p) => p.active),
          onClick: () => setMenuOpen(true),
        },
      ]}
    />
  );
}
