"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Avatar, Modal, Search } from "@/components/ui";
import { FEATURED_PEOPLE } from "@/config/demo-roles";
import { useDb, useSession } from "@/hooks/use-demo";
import type { User } from "@/domain/models";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";

const ROLE_ORDER = ["general_manager", "department_manager", "team_leader", "employee"];

export function DemoUserSwitcher() {
  const t = useT();
  const open = useUiStore((s) => s.demoSwitcherOpen);
  const setOpen = useUiStore((s) => s.setDemoSwitcherOpen);
  return (
    <Modal open={open} onClose={() => setOpen(false)} title={t("demo.title")} description={t("demo.banner")}>
      <PeopleList onDone={() => setOpen(false)} />
    </Modal>
  );
}

/** All demo people, grouped by department. Also used by the welcome screen. */
export function PeopleList({ onDone }: { onDone: () => void }) {
  const t = useT();
  const db = useDb();
  const { user: current } = useSession();
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rank = (u: User) => ROLE_ORDER.indexOf(db.roles.find((r) => r.id === u.roleId)?.key ?? "employee");
    const matches = db.users
      .filter((u) => !q || `${u.name} ${u.title}`.toLowerCase().includes(q))
      .sort((a, b) => rank(a) - rank(b));
    const featured = q
      ? []
      : FEATURED_PEOPLE.map((f) => db.users.find((u) => u.id === f.userId)).filter((u): u is User => !!u);
    return [
      { id: "featured", name: t("demo.quick"), users: featured },
      { id: "leadership", name: t("demo.leadership"), users: matches.filter((u) => !u.departmentId) },
      ...[...db.departments]
        .sort((a, b) => a.order - b.order)
        .map((d) => ({ id: d.id, name: d.name, users: matches.filter((u) => u.departmentId === d.id) })),
    ].filter((g) => g.users.length > 0);
  }, [db, query, t]);

  return (
    <div className="flex flex-col gap-5">
      <Search value={query} onValueChange={setQuery} placeholder={t("demo.search")} />
      {groups.length === 0 && <p className="py-6 text-center text-fg-muted">{t("demo.noResults")}</p>}
      {groups.map((g) => (
        <section key={g.id} aria-label={g.name}>
          <h3 className="eyebrow mb-2 text-accent-strong">{g.name}</h3>
          <ul className="flex flex-col gap-1.5">
            {g.users.map((u) => (
              <li key={u.id}>
                <PersonButton user={u} selected={u.id === current.id} onDone={onDone} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function PersonButton({ user, selected, onDone }: { user: User; selected: boolean; onDone: () => void }) {
  const t = useT();
  const router = useRouter();
  const switchUser = useDemoStore((s) => s.switchUser);
  return (
    <button
      type="button"
      aria-current={selected || undefined}
      onClick={() => {
        switchUser(user.id);
        onDone();
        router.push("/");
      }}
      className={cn(
        "flex min-h-15 w-full items-center gap-3 rounded-lg px-3 py-2 text-left ring-1 ring-inset transition-colors",
        selected ? "bg-primary-soft ring-primary" : "bg-surface ring-transparent hover:ring-border-strong",
      )}
    >
      <Avatar name={user.name} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{user.name}</span>
        <span className="block truncate text-sm text-fg-muted">{user.title}</span>
      </span>
      {selected && <Check className="size-5 shrink-0 text-primary" aria-label={t("demo.current")} />}
    </button>
  );
}
