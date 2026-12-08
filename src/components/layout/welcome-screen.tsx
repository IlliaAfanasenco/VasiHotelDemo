"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Avatar, Modal } from "@/components/ui";
import { BRAND } from "@/config/brand";
import { FEATURED_PEOPLE } from "@/config/demo-roles";
import { useDb } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { useDemoStore } from "@/stores/demo-store";
import { Brand } from "./brand";
import { PeopleList } from "./demo-user-switcher";

/** First launch: the hotel, one sentence, and a choice of role. */
export function WelcomeScreen() {
  const t = useT();
  const db = useDb();
  const switchUser = useDemoStore((s) => s.switchUser);
  const [all, setAll] = useState(false);

  function enter(userId: string) {
    switchUser(userId);
    window.scrollTo(0, 0);
  }

  return (
    <main className="relative min-h-dvh bg-ink text-ink-fg lg:grid lg:grid-cols-[1.15fr_1fr]">
      <div className="relative h-[34dvh] min-h-56 lg:h-auto">
        <Image src={BRAND.photos.coast} alt="" fill preload sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-ink/40 lg:bg-gradient-to-r lg:from-ink/20 lg:via-transparent lg:to-ink" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink/80 to-transparent" />
        <div className="absolute top-[calc(1.25rem+env(safe-area-inset-top))] left-5 lg:left-10">
          <Brand tagline />
        </div>
      </div>

      <div className="relative mx-auto flex w-full max-w-lg animate-rise flex-col justify-center px-5 pt-2 pb-[calc(2rem+env(safe-area-inset-bottom))] lg:px-10 lg:py-12">
        <p className="eyebrow text-accent">{t("welcome.eyebrow")}</p>
        <h1 className="mt-3 font-display text-[2.25rem] leading-[1.1] lg:text-5xl">{t("welcome.title")}</h1>
        <p className="mt-3 text-lg text-ink-muted">{t("welcome.intro")}</p>

        <h2 className="eyebrow mt-8 mb-3 text-ink-muted">{t("welcome.choose")}</h2>
        <ul className="flex flex-col gap-2">
          {FEATURED_PEOPLE.map((f) => {
            const person = db.users.find((u) => u.id === f.userId);
            if (!person) return null;
            return (
              <li key={f.userId}>
                <button
                  type="button"
                  onClick={() => enter(f.userId)}
                  className="group flex min-h-18 w-full items-center gap-4 rounded-xl bg-white/[0.07] px-4 py-3 text-left transition-colors hover:bg-white/[0.13]"
                >
                  <Avatar name={person.name} size="lg" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg leading-tight font-medium">{t(f.label)}</span>
                    <span className="block text-sm text-ink-muted">{t(f.hint)}</span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
        <button type="button" onClick={() => setAll(true)} className="mt-3 min-h-12 self-start text-accent underline-offset-4 hover:underline">
          {t("welcome.everyone")}
        </button>
        <p className="mt-4 text-sm text-ink-muted">{t("welcome.note")}</p>
      </div>

      <Modal open={all} onClose={() => setAll(false)} title={t("demo.title")}>
        <PeopleList onDone={() => setAll(false)} />
      </Modal>
    </main>
  );
}
