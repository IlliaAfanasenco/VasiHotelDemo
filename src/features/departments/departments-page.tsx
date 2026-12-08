"use client";

import { ModulePage } from "@/components/shared/module-page";
import { useScopedData } from "@/hooks/use-demo";
import { DepartmentCard } from "./department-card";

export function DepartmentsPage() {
  const { departments } = useScopedData();
  return (
    <ModulePage moduleId="departments">
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[...departments]
          .sort((a, b) => a.order - b.order)
          .map((d) => (
            <li key={d.id}>
              <DepartmentCard department={d} />
            </li>
          ))}
      </ul>
    </ModulePage>
  );
}
