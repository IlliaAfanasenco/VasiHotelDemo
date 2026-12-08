"use client";

import { useState } from "react";
import { PhotoPicker, type PickedPhoto } from "@/components/shared/photo-picker";
import { Restricted } from "@/components/shared/screen";
import { Button, ChipGroup, LinkButton, PageHeader, SuccessState, Textarea } from "@/components/ui";
import { getDepartmentProfile } from "@/config/department-profile";
import { useDb, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { createRequest } from "@/services/request-service";
import { toast } from "@/stores/toast-store";

/** Report a problem: photo → what kind → send. Nothing else is required. */
export function ReportPage() {
  const t = useT();
  const db = useDb();
  const { user, department, can } = useSession();
  const profile = getDepartmentProfile(department?.slug);

  const [photo, setPhoto] = useState<PickedPhoto>();
  const [kind, setKind] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  if (!can("issues.report")) return <Restricted />;

  if (sent) {
    return (
      <SuccessState title={t("report.sentTitle")} description={t("report.sentBody")}>
        <LinkButton href="/" size="lg">
          {t("shell.backHome")}
        </LinkButton>
        <Button
          size="lg"
          variant="secondary"
          onClick={() => {
            setSent(false);
            setPhoto(undefined);
            setKind("");
            setNote("");
          }}
        >
          {t("report.another")}
        </Button>
      </SuccessState>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!kind) {
      setError(t("report.chooseKind"));
      return;
    }
    setSending(true);
    try {
      const category = t(`report.categories.${kind as (typeof profile.reportCategories)[number]}`);
      const maintenance = db.departments.find((d) => d.slug === "general-maintenance");
      await createRequest(db, user, {
        kind: "maintenance",
        title: t("report.problemTitle", { category }),
        description: note,
        departmentId: maintenance?.id,
        photo,
      });
      setSent(true);
      window.scrollTo(0, 0);
    } catch {
      toast.error(t("shell.somethingWrong"));
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-xl flex-col gap-5">
      <PageHeader title={t("report.title")} description={t("report.intro")} />
      <PhotoPicker photo={photo} onChange={setPhoto} label={t("report.takePhoto")} hint={t("report.photoOptional")} />
      <ChipGroup
        legend={t("report.kind")}
        value={kind}
        error={error}
        onChange={(v) => {
          setKind(v);
          setError(undefined);
        }}
        options={profile.reportCategories.map((c) => ({ value: c, label: t(`report.categories.${c}`) }))}
      />
      <Textarea label={t("report.note")} placeholder={t("report.notePlaceholder")} rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
      <Button type="submit" size="lg" loading={sending} className="w-full">
        {t("report.send")}
      </Button>
    </form>
  );
}
