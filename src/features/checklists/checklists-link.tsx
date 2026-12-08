"use client";

import { ClipboardCheck } from "lucide-react";
import { ListCard } from "@/components/ui";
import { MenuItem } from "@/features/profile/menu-item";
import { useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { checklistProgress } from "@/services/checklist-service";

/** Shortcut shown to employees whose team has checklists. */
export function ChecklistsLink() {
  const t = useT();
  const { can } = useSession();
  const { checklists } = useScopedData();
  if (!can("checklists.view") || !checklists.length) return null;
  const totals = checklists.map(checklistProgress);
  const done = totals.reduce((sum, p) => sum + p.done, 0);
  const total = totals.reduce((sum, p) => sum + p.total, 0);
  return (
    <ListCard>
      <li>
        <MenuItem icon={ClipboardCheck} title={t("home.checklists")} hint={t("checklists.progress", { done, total })} href="/checklists" />
      </li>
    </ListCard>
  );
}
