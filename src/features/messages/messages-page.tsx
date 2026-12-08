"use client";

import { MessagesSquare } from "lucide-react";
import { Restricted } from "@/components/shared/screen";
import { EmptyState } from "@/components/ui";
import { workspaceFor } from "@/config/workspace";
import { useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { ConversationList } from "./conversation-list";

export function MessagesPage() {
  const t = useT();
  const { can, role } = useSession();
  if (!can("messages.view")) return <Restricted />;
  const split = workspaceFor(role) === "management";
  return (
    <div className={cn(split && "lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start lg:gap-6")}>
      <ConversationList />
      {split && (
        <EmptyState
          title={t("messenger.choose")}
          icon={<MessagesSquare className="size-6" aria-hidden />}
          className="hidden min-h-96 justify-center lg:flex"
        />
      )}
    </div>
  );
}
