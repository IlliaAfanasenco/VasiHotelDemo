"use client";

import { useSession } from "@/hooks/use-demo";
import { EmployeeHome } from "./employee-home";
import { ManagementHome } from "./management-home";

/** Same route, two purpose-built home screens. */
export function DashboardPage() {
  const { role } = useSession();
  return role.scope === "self" ? <EmployeeHome /> : <ManagementHome />;
}
