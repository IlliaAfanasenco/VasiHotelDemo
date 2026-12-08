"use client";

import { useState } from "react";
import { PhotoPicker, type PickedPhoto } from "@/components/shared/photo-picker";
import { Button, ChipGroup, Modal, Textarea } from "@/components/ui";
import type { Report } from "@/domain/models";
import { newReportSchema } from "@/domain/schemas";
import { useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { createReport } from "@/services/report-service";
import { toast } from "@/stores/toast-store";
import { useUiStore } from "@/stores/ui-store";

const KINDS: Array<Report["kind"]> = ["shift", "daily", "incident", "inventory"];

export function ReportFormSheet() {
  const t = useT();
  const open = useUiStore((s) => s.reportFormOpen);
  const setOpen = useUiStore((s) => s.setReportFormOpen);
  return (
    <Modal open={open} onClose={() => setOpen(false)} title={t("reports.formTitle")} description={t("reports.formHint")} size="lg">
      {open && <ReportForm onDone={() => setOpen(false)} />}
    </Modal>
  );
}

function ReportForm({ onDone }: { onDone: () => void }) {
  const t = useT();
  const { user, department, team } = useSession();
  const [kind, setKind] = useState<Report["kind"]>("shift");
  const [summary, setSummary] = useState("");
  const [photo, setPhoto] = useState<PickedPhoto>();
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = newReportSchema.safeParse({ summary });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setSending(true);
    try {
      const unit = team?.name ?? department?.name ?? user.title;
      await createReport(user, { kind, summary, photo, title: t("reports.titleFor", { kind: t(`reports.kinds.${kind}`), unit }) });
      toast.success(t("reports.sent"));
      onDone();
    } catch {
      toast.error(t("shell.somethingWrong"));
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <ChipGroup
        legend={t("reports.kind")}
        value={kind}
        onChange={(v) => setKind(v as Report["kind"])}
        options={KINDS.map((k) => ({ value: k, label: t(`reports.kinds.${k}`) }))}
      />
      <Textarea
        label={t("reports.summary")}
        placeholder={t("reports.summaryPlaceholder")}
        value={summary}
        error={error}
        onChange={(e) => {
          setSummary(e.target.value);
          setError(undefined);
        }}
      />
      <PhotoPicker photo={photo} onChange={setPhoto} label={t("reports.photo")} />
      <Button type="submit" size="lg" loading={sending}>
        {t("reports.send")}
      </Button>
    </form>
  );
}
