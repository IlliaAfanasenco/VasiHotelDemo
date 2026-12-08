"use client";

import { useState } from "react";
import { Button, ChipGroup, EmptyState, PageHeader, Section, Segmented, Textarea } from "@/components/ui";
import { ModulePage } from "@/components/shared/module-page";
import { Restricted } from "@/components/shared/screen";
import { getDepartmentProfile } from "@/config/department-profile";
import { useDb, useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { createRequest } from "@/services/request-service";
import { toast } from "@/stores/toast-store";
import { RequestCard } from "./request-card";

export function RequestsPage() {
  const { role } = useSession();
  return role.scope === "self" ? <SuppliesPage /> : <ManagementRequests />;
}

/** Employee: choose what you need, send. */
function SuppliesPage() {
  const t = useT();
  const db = useDb();
  const { user, department, can } = useSession();
  const { requests } = useScopedData();
  const profile = getDepartmentProfile(department?.slug);
  const [item, setItem] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  if (!can("requests.view")) return <Restricted />;

  const mine = [...requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!item) {
      setError(t("supplies.chooseItem"));
      return;
    }
    setSending(true);
    try {
      await createRequest(db, user, {
        kind: "supply",
        title: t(`supplies.items.${item as (typeof profile.supplies)[number]}`),
        description: note,
      });
      toast.success(t("supplies.sent"));
      setItem("");
      setNote("");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={submit} className="flex flex-col gap-5">
        <PageHeader title={t("supplies.title")} description={t("supplies.intro")} />
        <ChipGroup
          legend={t("supplies.kind")}
          value={item}
          error={error}
          onChange={(v) => {
            setItem(v);
            setError(undefined);
          }}
          options={profile.supplies.map((s) => ({ value: s, label: t(`supplies.items.${s}`) }))}
        />
        <Textarea label={t("supplies.note")} rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
        <Button type="submit" size="lg" loading={sending} className="w-full">
          {t("supplies.send")}
        </Button>
      </form>
      <Section title={t("supplies.mine")}>
        {mine.length === 0 ? (
          <EmptyState title={t("supplies.none")} />
        ) : (
          <ul className="flex flex-col gap-3">
            {mine.map((r) => (
              <li key={r.id}>
                <RequestCard request={r} showRequester={false} />
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}

/** Management: requests in scope, with one-tap decisions. */
function ManagementRequests() {
  const t = useT();
  const { requests } = useScopedData();
  const [filter, setFilter] = useState<"open" | "all">("open");
  const open = requests.filter((r) => r.status === "open" || r.status === "approved");
  const sorted = [...(filter === "open" ? open : requests)].sort(
    (a, b) => Number(b.status === "open") - Number(a.status === "open") || b.createdAt.localeCompare(a.createdAt),
  );
  return (
    <ModulePage moduleId="requests">
      <Segmented
        label={t("requestsPage.filter")}
        value={filter}
        onChange={setFilter}
        className="mb-4"
        options={[
          { id: "open", label: t("requestsPage.open"), count: open.length },
          { id: "all", label: t("requestsPage.all"), count: requests.length },
        ]}
      />
      {sorted.length === 0 ? (
        <EmptyState title={t("requestsPage.empty")} />
      ) : (
        <ul className="grid items-start gap-3 xl:grid-cols-2">
          {sorted.map((r) => (
            <li key={r.id}>
              <RequestCard request={r} />
            </li>
          ))}
        </ul>
      )}
    </ModulePage>
  );
}
