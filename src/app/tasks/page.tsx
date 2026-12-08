import { Suspense } from "react";
import { TasksPage } from "@/features/tasks/tasks-page";

export default function Page() {
  // The list reads an optional ?filter= from the address.
  return (
    <Suspense>
      <TasksPage />
    </Suspense>
  );
}
