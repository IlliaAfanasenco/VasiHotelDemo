"use client";

import type { ReactNode } from "react";
import { PageHeader } from "@/components/ui";
import { getModule, type ModuleId } from "@/config/modules";
import { useSession } from "@/hooks/use-demo";
import { messages } from "@/i18n";
import { Restricted } from "./screen";

/**
 * Standard page frame for every section: header + simulated access guard.
 * The guard is a demo simulation, not security.
 */
export function ModulePage({
  moduleId,
  title,
  description,
  actions,
  children,
}: {
  moduleId: ModuleId;
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { can } = useSession();
  const copy = messages.modules[moduleId];
  if (!can(getModule(moduleId).permission)) return <Restricted />;
  return (
    <>
      <PageHeader title={title ?? copy.label} description={description ?? copy.description} actions={actions} />
      {children}
    </>
  );
}
