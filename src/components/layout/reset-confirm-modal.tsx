"use client";

import { useRouter } from "next/navigation";
import { Button, Modal } from "@/components/ui";
import { useT } from "@/i18n/use-t";
import { useDemoStore } from "@/stores/demo-store";
import { toast } from "@/stores/toast-store";
import { useUiStore } from "@/stores/ui-store";

export function ResetConfirmModal() {
  const t = useT();
  const open = useUiStore((s) => s.resetConfirmOpen);
  const setOpen = useUiStore((s) => s.setResetConfirmOpen);
  const resetDemo = useDemoStore((s) => s.resetDemo);
  const router = useRouter();
  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title={t("shell.resetConfirmTitle")}
      description={t("shell.resetConfirmBody")}
    >
      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <Button
          variant="danger"
          className="flex-1"
          onClick={() => {
            resetDemo();
            setOpen(false);
            toast.success(t("shell.resetDone"));
            router.push("/");
          }}
        >
          {t("shell.resetConfirm")}
        </Button>
        <Button variant="secondary" className="flex-1" onClick={() => setOpen(false)}>
          {t("shell.cancel")}
        </Button>
      </div>
    </Modal>
  );
}
