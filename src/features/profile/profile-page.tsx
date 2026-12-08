"use client";

import { Bell, ClipboardCheck, Globe, Home, Lock, Mail, PackagePlus, RotateCcw, UsersRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar, ListCard, Section } from "@/components/ui";
import { useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";
import { MenuItem } from "./menu-item";

/** Who you are, personal shortcuts and the demo controls. */
export function ProfilePage() {
  const t = useT();
  const router = useRouter();
  const { user, role, department, team, can } = useSession();
  const showWelcome = useDemoStore((s) => s.showWelcome);
  const setConfidentialOpen = useUiStore((s) => s.setConfidentialOpen);
  const setDemoSwitcherOpen = useUiStore((s) => s.setDemoSwitcherOpen);
  const setResetConfirmOpen = useUiStore((s) => s.setResetConfirmOpen);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <Avatar name={user.name} size="xl" />
        <h1 className="mt-1 font-display text-[1.75rem] leading-tight">{user.name}</h1>
        <p className="text-fg-muted">{user.title}</p>
        <p className="eyebrow text-accent-strong">{[department?.name, team?.name].filter(Boolean).join(" · ") || role.name}</p>
      </header>

      <ListCard>
        {can("requests.view") && role.scope === "self" && (
          <li>
            <MenuItem icon={PackagePlus} title={t("profile.supplies")} hint={t("profile.suppliesHint")} href="/requests" />
          </li>
        )}
        {can("checklists.view") && (
          <li>
            <MenuItem icon={ClipboardCheck} title={t("profile.checklists")} hint={t("profile.checklistsHint")} href="/checklists" />
          </li>
        )}
        {can("notifications.view") && (
          <li>
            <MenuItem icon={Bell} title={t("profile.notifications")} href="/notifications" />
          </li>
        )}
        {can("confidential.send") && (
          <li>
            <MenuItem icon={Lock} title={t("profile.contactGm")} hint={t("profile.contactGmHint")} onClick={() => setConfidentialOpen(true)} />
          </li>
        )}
        <li>
          <MenuItem icon={Mail} title={t("profile.email")} hint={user.email} />
        </li>
        <li>
          <MenuItem
            icon={Globe}
            title={t("profile.language")}
            hint={t("profile.languageHint")}
            trailing={<span className="text-fg-muted">{t("profile.languageValue")}</span>}
          />
        </li>
      </ListCard>

      <Section title={t("profile.demo")}>
        <ListCard>
          <li>
            <MenuItem icon={UsersRound} title={t("profile.demoUser")} hint={t("profile.demoUserHint")} onClick={() => setDemoSwitcherOpen(true)} />
          </li>
          <li>
            <MenuItem
              icon={Home}
              title={t("profile.welcome")}
              hint={t("profile.welcomeHint")}
              onClick={() => {
                router.push("/");
                showWelcome();
              }}
            />
          </li>
          <li>
            <MenuItem icon={RotateCcw} title={t("profile.reset")} hint={t("profile.resetHint")} danger onClick={() => setResetConfirmOpen(true)} />
          </li>
        </ListCard>
      </Section>
    </div>
  );
}
