"use client";

import { AlertTriangle, WifiOff, X } from "lucide-react";
import { useT } from "@/i18n/use-t";
import { useOnlineStatus } from "@/platform/hooks";
import { useDemoStore } from "@/stores/demo-store";

/** Honest, dismissible messages about storage, damaged data and connection. */
export function StatusBanner() {
  const t = useT();
  const online = useOnlineStatus();
  const notice = useDemoStore((s) => s.notice);
  const mode = useDemoStore((s) => s.storageMode);
  const dismiss = useDemoStore((s) => s.dismissNotice);

  const items: Array<{ key: string; text: string; icon: "warn" | "offline"; dismissible?: boolean }> = [];
  if (!online) items.push({ key: "offline", text: t("shell.offline"), icon: "offline" });
  if (mode === "memory") items.push({ key: "memory", text: t("shell.storageMemory"), icon: "warn" });
  if (notice) items.push({ key: "notice", text: notice, icon: "warn", dismissible: true });
  if (!items.length) return null;

  return (
    <div className="flex flex-col">
      {items.map((i) => (
        <div
          key={i.key}
          role="status"
          className="flex items-start gap-2 border-b border-warning/20 bg-warning-soft px-4 py-2.5 text-sm text-warning"
        >
          {i.icon === "offline" ? (
            <WifiOff className="mt-0.5 size-4 shrink-0" aria-hidden />
          ) : (
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          )}
          <p className="flex-1">{i.text}</p>
          {i.dismissible && (
            <button type="button" aria-label={t("shell.dismiss")} onClick={dismiss} className="grid size-8 place-items-center">
              <X className="size-4" aria-hidden />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
