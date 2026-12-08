"use client";

import { Camera, FileText, Plus } from "lucide-react";
import { useState } from "react";
import { ModulePage } from "@/components/shared/module-page";
import { Restricted } from "@/components/shared/screen";
import { Button, EmptyState, LinkButton, ListCard, PageHeader, Section, Segmented } from "@/components/ui";
import type { Report } from "@/domain/models";
import { RequestCard } from "@/features/requests/request-card";
import { useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { sortByNewest } from "@/services/report-service";
import { useUiStore } from "@/stores/ui-store";
import { ReportRow } from "./report-row";

export function ReportsPage() {
  const { role } = useSession();
  return role.scope === "self" ? <EmployeeReports /> : <ManagementReports />;
}

function Reports({ reports }: { reports: Report[] }) {
  const t = useT();
  if (!reports.length) return <EmptyState title={t("reports.none")} description={t("reports.noneBody")} />;
  return (
    <ListCard>
      {sortByNewest(reports).map((r) => (
        <li key={r.id}>
          <ReportRow report={r} />
        </li>
      ))}
    </ListCard>
  );
}

/** Employee: two clear actions, then what they already sent. */
function EmployeeReports() {
  const t = useT();
  const { can, user } = useSession();
  const { reports, requests } = useScopedData();
  const openForm = useUiStore((s) => s.setReportFormOpen);
  if (!can("reports.view")) return <Restricted />;
  const problems = requests.filter((r) => r.kind === "maintenance" && r.requesterId === user.id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <PageHeader title={t("tabs.reports")} />
        <div className="flex flex-col gap-3">
          <Button size="lg" onClick={() => openForm(true)}>
            <FileText className="size-5" aria-hidden />
            {t("home.sendReport")}
          </Button>
          <LinkButton href="/report" size="lg" variant="secondary">
            <Camera className="size-5 text-danger" aria-hidden />
            {t("home.reportProblem")}
          </LinkButton>
        </div>
      </div>
      <Section title={t("reports.mine")}>
        <Reports reports={reports} />
      </Section>
      {problems.length > 0 && (
        <Section title={t("reports.myProblems")} count={problems.length}>
          <ul className="flex flex-col gap-3">
            {problems.map((r) => (
              <li key={r.id}>
                <RequestCard request={r} showRequester={false} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

type Filter = "all" | Report["kind"];

function ManagementReports() {
  const t = useT();
  const { reports } = useScopedData();
  const openForm = useUiStore((s) => s.setReportFormOpen);
  const [filter, setFilter] = useState<Filter>("all");
  const kinds: Array<Report["kind"]> = ["shift", "daily", "incident", "inventory"];

  return (
    <ModulePage
      moduleId="reports"
      actions={
        <Button onClick={() => openForm(true)}>
          <Plus className="size-5" aria-hidden />
          {t("reports.send")}
        </Button>
      }
    >
      <Segmented
        label={t("reports.filter")}
        value={filter}
        onChange={setFilter}
        className="mb-4"
        options={[
          { id: "all", label: t("reports.all"), count: reports.length },
          ...kinds.map((k) => ({ id: k, label: t(`reports.kinds.${k}`), count: reports.filter((r) => r.kind === k).length })),
        ]}
      />
      <Reports reports={reports.filter((r) => filter === "all" || r.kind === filter)} />
    </ModulePage>
  );
}
