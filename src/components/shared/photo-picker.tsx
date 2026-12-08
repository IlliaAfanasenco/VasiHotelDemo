"use client";

import { Camera } from "lucide-react";
import { useRef } from "react";
import { useT } from "@/i18n/use-t";
import { fileToSmallDataUrl } from "@/lib/image";
import { toast } from "@/stores/toast-store";

export interface PickedPhoto {
  name: string;
  dataUrl: string;
}

/** Large camera button that turns into a preview. Photos stay on this device. */
export function PhotoPicker({
  photo,
  onChange,
  label,
  hint,
}: {
  photo?: PickedPhoto;
  onChange: (photo: PickedPhoto) => void;
  label: string;
  hint?: string;
}) {
  const t = useT();
  const ref = useRef<HTMLInputElement>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      onChange({ name: file.name || "photo.jpg", dataUrl: await fileToSmallDataUrl(file) });
    } catch {
      toast.error(t("task.photoFailed"));
    }
  }

  return (
    <>
      <input ref={ref} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden onChange={onFile} />
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className="relative flex min-h-40 w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border-2 border-dashed border-border-strong bg-surface hover:border-accent"
      >
        {photo ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.dataUrl} alt={photo.name} className="absolute inset-0 size-full object-cover" />
            <span className="absolute right-3 bottom-3 rounded-full bg-ink/80 px-3 py-1.5 text-sm text-ink-fg">{t("report.retake")}</span>
          </>
        ) : (
          <>
            <span className="mb-1 grid size-14 place-items-center rounded-full bg-accent-soft text-accent-strong">
              <Camera className="size-7" strokeWidth={1.6} aria-hidden />
            </span>
            <span className="text-lg font-medium">{label}</span>
            {hint && <span className="text-sm text-fg-subtle">{hint}</span>}
          </>
        )}
      </button>
    </>
  );
}
