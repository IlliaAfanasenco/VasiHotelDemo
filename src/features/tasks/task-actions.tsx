"use client";

import { Check, LifeBuoy } from "lucide-react";
import { useState } from "react";
import { Button, Modal, Textarea } from "@/components/ui";
import type { Task } from "@/domain/models";
import { useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import {
  blockTask,
  completeTask,
  reviewTask,
  saveTaskNote,
  startTask,
  stepsProgress,
  unblockTask,
} from "@/services/task-service";
import { toast } from "@/stores/toast-store";

type Sheet = "help" | "return" | null;

/** The primary action — always in the same place, always one tap. */
export function TaskActions({ task, note, onCompleted }: { task: Task; note: string; onCompleted: () => void }) {
  const t = useT();
  const { user, can } = useSession();
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [text, setText] = useState("");

  const isAssignee = task.assigneeId === user.id;
  const working = task.status === "in_progress" || task.status === "needs_rework";
  const { done, total } = stepsProgress(task);
  const left = total - done;

  async function run(action: () => Promise<void>, success?: string) {
    setBusy(true);
    try {
      await action();
      if (success) toast.success(success);
      setSheet(null);
      setText("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("shell.somethingWrong"));
    } finally {
      setBusy(false);
    }
  }

  const helpButton = isAssignee && (working || task.status === "todo") && (
    <Button size="lg" variant="secondary" onClick={() => setSheet("help")} className="shrink-0 px-4">
      <LifeBuoy className="size-5" aria-hidden />
      <span className="sr-only min-[375px]:not-sr-only">{t("task.needHelp")}</span>
    </Button>
  );

  let content: React.ReactNode = null;
  if (task.status === "awaiting_review" && can("tasks.review")) {
    content = (
      <>
        <Button size="lg" variant="secondary" className="flex-1" onClick={() => setSheet("return")}>
          {t("task.returnRework")}
        </Button>
        <Button
          size="lg"
          className="flex-[2]"
          loading={busy}
          onClick={() => run(() => reviewTask(task.id, user.id, "approve"), t("task.toastApproved"))}
        >
          <Check className="size-5" aria-hidden />
          {t("task.approve")}
        </Button>
      </>
    );
  } else if (task.status === "blocked") {
    content = (
      <Button
        size="lg"
        className="flex-1"
        loading={busy}
        onClick={() => run(() => unblockTask(task.id, user.id), t("task.unblocked"))}
      >
        {t("task.unblock")}
      </Button>
    );
  } else if (isAssignee && task.status === "todo") {
    content = (
      <>
        {helpButton}
        <Button
          size="lg"
          className="flex-1"
          loading={busy}
          onClick={() => run(() => startTask(task.id, user.id), t("task.toastStarted"))}
        >
          {t("task.start")}
        </Button>
      </>
    );
  } else if (isAssignee && working) {
    content = (
      <>
        {helpButton}
        <Button
          size="lg"
          className="flex-1"
          disabled={left > 0}
          loading={busy}
          onClick={() =>
            run(async () => {
              // The comment field may still hold unsaved text.
              await saveTaskNote(task.id, note);
              await completeTask(task.id, user.id);
              onCompleted();
            })
          }
        >
          {t("task.complete")}
        </Button>
      </>
    );
  }

  if (!content) return null;

  return (
    <div className="sticky bottom-0 z-10 -mx-4 border-t border-border bg-canvas/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:-mx-6 md:px-6 lg:mx-0 lg:px-0">
      {isAssignee && working && left > 0 && (
        <p className="mb-2 text-center text-sm text-fg-muted">{t("task.finishFirst", { count: left })}</p>
      )}
      <div className="flex gap-3">{content}</div>

      <Modal
        open={sheet !== null}
        onClose={() => setSheet(null)}
        title={sheet === "help" ? t("task.needHelpTitle") : t("task.returnTitle")}
      >
        <div className="flex flex-col gap-4">
          <Textarea
            label={sheet === "help" ? t("task.needHelpLabel") : t("task.returnNoteLabel")}
            placeholder={sheet === "help" ? t("task.needHelpPlaceholder") : t("task.returnNotePlaceholder")}
            value={text}
            onChange={(e) => setText(e.target.value)}
            data-autofocus
          />
          <Button
            size="lg"
            loading={busy}
            onClick={() =>
              sheet === "help"
                ? run(() => blockTask(task.id, user.id, text), t("task.needHelpSent"))
                : run(() => reviewTask(task.id, user.id, "return", text), t("task.toastReturned"))
            }
          >
            {sheet === "help" ? t("task.needHelpSend") : t("task.returnConfirm")}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
