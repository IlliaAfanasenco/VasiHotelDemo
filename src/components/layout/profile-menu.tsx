"use client";

import { Lock, RotateCcw, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar, Dropdown, type DropdownItem } from "@/components/ui";
import { useSession } from "@/hooks/use-demo";
import { messages } from "@/i18n";
import { useUiStore } from "@/stores/ui-store";

export function ProfileMenu() {
  const router = useRouter();
  const { user, role, can } = useSession();
  const setResetConfirmOpen = useUiStore((s) => s.setResetConfirmOpen);
  const setConfidentialOpen = useUiStore((s) => s.setConfidentialOpen);

  const items: DropdownItem[] = [
    {
      id: "profile",
      label: messages.shell.profile,
      icon: <UserRound className="size-4" aria-hidden />,
      onSelect: () => router.push("/profile"),
    },
  ];
  if (can("confidential.send")) {
    items.push({
      id: "confidential",
      label: messages.shell.confidential,
      icon: <Lock className="size-4" aria-hidden />,
      onSelect: () => setConfidentialOpen(true),
    });
  }
  items.push({
    id: "reset",
    label: messages.shell.resetDemo,
    icon: <RotateCcw className="size-4" aria-hidden />,
    danger: true,
    onSelect: () => setResetConfirmOpen(true),
  });

  return (
    <Dropdown
      triggerLabel={`${messages.shell.profile}: ${user.name}, ${role.name}`}
      triggerClassName="flex min-h-10 min-w-10 items-center justify-center rounded-full"
      trigger={<Avatar name={user.name} />}
      items={items}
      panelClassName="w-64"
    />
  );
}
