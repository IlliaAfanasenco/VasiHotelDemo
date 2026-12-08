import { ListCard } from "@/components/ui";
import type { Task } from "@/domain/models";
import { TaskRow } from "./task-row";

export function TaskList({ tasks, showAssignee }: { tasks: Task[]; showAssignee?: boolean }) {
  return (
    <ListCard>
      {tasks.map((task) => (
        <li key={task.id}>
          <TaskRow task={task} showAssignee={showAssignee} />
        </li>
      ))}
    </ListCard>
  );
}
