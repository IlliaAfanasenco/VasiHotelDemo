"use client";

import { Loader2 } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { Button, ErrorState, ToastViewport } from "@/components/ui";
import { EmployeeShell } from "@/components/employee/employee-shell";
import { workspaceFor } from "@/config/workspace";
import { ReportFormSheet } from "@/features/reports/report-form-sheet";
import { TaskFormSheet } from "@/features/tasks/task-form-sheet";
import { useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { clearSavedDataAndRetry, useDemoStore } from "@/stores/demo-store";
import { Brand } from "./brand";
import { ConfidentialModal } from "./confidential-modal";
import { DemoUserSwitcher } from "./demo-user-switcher";
import { ManagementShell } from "./management-shell";
import { ResetConfirmModal } from "./reset-confirm-modal";
import { WelcomeScreen } from "./welcome-screen";

declare global {
  interface Window {
    __vasiReady?: boolean;
  }
}

/**
 * Initialises the demo state, shows the real error (with retry) if that fails,
 * and then picks the workspace for the current user's role.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const t = useT();
  const status = useDemoStore((s) => s.status);
  const error = useDemoStore((s) => s.error);

  useEffect(() => {
    useDemoStore.getState().initialize();
  }, []);

  useEffect(() => {
    if (status === "ready") {
      window.__vasiReady = true;
      // The static boot-diagnostics panel is only for a start that never finishes.
      document.getElementById("boot-help")?.setAttribute("hidden", "");
    }
  }, [status]);

  if (status === "error") {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-3 p-4">
        <ErrorState title={t("shell.errorTitle")} description={error} onRetry={() => useDemoStore.getState().initialize()} />
        <Button variant="secondary" onClick={clearSavedDataAndRetry}>
          {t("shell.clearAndRetry")}
        </Button>
      </div>
    );
  }

  if (status !== "ready") {
    return (
      <div role="status" className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-ink text-ink-muted">
        <Brand />
        <p className="flex items-center gap-2">
          <Loader2 className="size-4 animate-spin text-accent" aria-hidden />
          {t("shell.loading")}…
        </p>
      </div>
    );
  }

  return <Workspaces>{children}</Workspaces>;
}

function Workspaces({ children }: { children: ReactNode }) {
  const welcomed = useDemoStore((s) => s.welcomed);
  const { role, user } = useSession();
  const Shell = workspaceFor(role) === "employee" ? EmployeeShell : ManagementShell;
  return (
    <>
      {welcomed ? (
        // Re-mount per person so filters and drafts never carry over between roles.
        <Shell key={user.id}>{children}</Shell>
      ) : (
        <WelcomeScreen />
      )}
      <ConfidentialModal />
      <DemoUserSwitcher />
      <ResetConfirmModal />
      <TaskFormSheet />
      <ReportFormSheet />
      <ToastViewport />
    </>
  );
}
