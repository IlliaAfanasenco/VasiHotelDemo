"use client";

import { useState } from "react";
import { ModulePage } from "@/components/shared/module-page";
import { EmptyState, ListCard, Search, Section, Segmented } from "@/components/ui";
import { PersonRow } from "@/features/team/person-row";
import { useScopedData } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { teamStatus } from "@/services/overview-service";

type Filter = "all" | "help";

export function EmployeesPage() {
  const t = useT();
  const { employees, departments, tasks } = useScopedData();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const everyone = teamStatus(employees, tasks);
  const q = query.trim().toLowerCase();
  const shown = everyone.filter(
    (p) => (filter === "all" || p.presence === "needs_help") && `${p.user.name} ${p.user.title}`.toLowerCase().includes(q),
  );
  const groups = [
    { id: undefined as string | undefined, name: t("demo.leadership") },
    ...[...departments].sort((a, b) => a.order - b.order),
  ]
    .map((d) => ({ ...d, people: shown.filter((p) => p.user.departmentId === d.id) }))
    .filter((g) => g.people.length > 0);

  return (
    <ModulePage moduleId="employees">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Search value={query} onValueChange={setQuery} placeholder={t("team.search")} className="w-full sm:max-w-xs" />
        <Segmented
          label={t("team.filter")}
          value={filter}
          onChange={setFilter}
          options={[
            { id: "all", label: t("team.all"), count: everyone.length },
            { id: "help", label: t("team.help"), count: everyone.filter((p) => p.presence === "needs_help").length },
          ]}
        />
      </div>
      {groups.length === 0 ? (
        <EmptyState title={t("team.none")} />
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-2">
          {groups.map((g) => (
            <Section key={g.name} title={g.name} count={g.people.length}>
              <ListCard>
                {g.people.map((p) => (
                  <li key={p.user.id}>
                    <PersonRow status={p} />
                  </li>
                ))}
              </ListCard>
            </Section>
          ))}
        </div>
      )}
    </ModulePage>
  );
}
