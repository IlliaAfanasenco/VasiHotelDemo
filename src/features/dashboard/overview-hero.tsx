"use client";

import { FileText, MessageCircle, Plus } from "lucide-react";
import Image from "next/image";
import { Button, LinkButton } from "@/components/ui";
import { BRAND, departmentPhoto } from "@/config/brand";
import { useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { formatLongDate } from "@/lib/format";
import { useUiStore } from "@/stores/ui-store";
import { greetingKey } from "./greeting";

/** Greeting, one-line state of affairs and the three most common actions. */
export function OverviewHero({ attention }: { attention: number }) {
  const t = useT();
  const { user, role, department, team, can } = useSession();
  const setTaskDraft = useUiStore((s) => s.setTaskDraft);
  const openReport = useUiStore((s) => s.setReportFormOpen);
  const scope =
    role.scope === "organization" ? t("overview.property") : role.scope === "team" ? `${team?.name} · ${department?.name}` : department?.name;
  const photo = (role.scope !== "organization" && department && departmentPhoto(department.slug)) || BRAND.photos.coast;
  const state =
    attention === 0 ? t("overview.allCalm") : attention === 1 ? t("overview.attentionOne") : t("overview.attentionCount", { count: attention });

  return (
    <header className="relative -mx-4 -mt-5 overflow-hidden bg-ink px-4 pt-6 pb-5 text-ink-fg md:-mx-6 md:px-6 lg:mx-0 lg:mt-0 lg:rounded-2xl lg:px-8 lg:pt-14 lg:pb-7">
      <Image src={photo} alt="" fill preload sizes="(min-width: 1024px) 80vw, 100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/40 lg:bg-gradient-to-r lg:from-ink lg:via-ink/70 lg:to-ink/10" />
      <div className="relative">
        <p className="eyebrow text-accent">
          {scope}
          <span className="lg:hidden"> · {formatLongDate(new Date())}</span>
        </p>
        <h1 className="mt-2 font-display text-[1.75rem] leading-tight lg:text-4xl">
          {t(greetingKey(), { name: user.name.split(" ")[0] })}
        </h1>
        <p className="mt-1 text-ink-fg/85">{state}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {can("tasks.review") && (
            <Button variant="accent" onClick={() => setTaskDraft({})}>
              <Plus className="size-5" aria-hidden />
              {t("overview.newTask")}
            </Button>
          )}
          <LinkButton href="/messages" variant="inverse">
            <MessageCircle className="size-5" aria-hidden />
            {t("overview.message")}
          </LinkButton>
          {role.scope !== "organization" && (
            <Button variant="inverse" onClick={() => openReport(true)}>
              <FileText className="size-5" aria-hidden />
              {t("overview.sendReport")}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
