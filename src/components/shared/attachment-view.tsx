"use client";

import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { Attachment } from "@/domain/models";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { loadMedia } from "@/lib/media-store";

/** Resolves a locally stored video or voice note to a playable URL. */
function useMediaUrl(key?: string): { url?: string; missing: boolean } {
  const [state, setState] = useState<{ url?: string; missing: boolean }>({ missing: false });
  useEffect(() => {
    if (!key) return;
    let url: string | undefined;
    let cancelled = false;
    void loadMedia(key).then((blob) => {
      if (cancelled) return;
      url = blob ? URL.createObjectURL(blob) : undefined;
      setState({ url, missing: !blob });
    });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [key]);
  return state;
}

export function AttachmentGallery({ items, onRemove }: { items: Attachment[]; onRemove?: (id: string) => void }) {
  if (!items.length) return null;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map((a) => (
        <AttachmentItem key={a.id} attachment={a} onRemove={onRemove} />
      ))}
    </ul>
  );
}

function AttachmentItem({ attachment, onRemove }: { attachment: Attachment; onRemove?: (id: string) => void }) {
  const t = useT();
  const media = useMediaUrl(attachment.mediaKey);
  const audio = attachment.mimeType.startsWith("audio/");
  const video = attachment.mimeType.startsWith("video/");

  return (
    <li className={cn("relative min-w-0", audio && "col-span-2 sm:col-span-3")}>
      {attachment.dataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={attachment.dataUrl} alt={attachment.name} className="aspect-square w-full rounded-lg object-cover" />
      ) : media.missing ? (
        <p className="rounded-lg bg-surface-muted p-3 text-sm text-fg-muted">{t("task.mediaMissing")}</p>
      ) : audio ? (
        <div className={cn("rounded-lg bg-surface p-3 shadow-sm", onRemove && "pr-14")}>
          <p className="mb-1.5 text-sm text-fg-muted">{t("task.voiceNote")}</p>
          <audio controls src={media.url} className="w-full" />
        </div>
      ) : video ? (
        <video controls playsInline src={media.url} className="aspect-square w-full rounded-lg bg-ink object-cover" />
      ) : null}
      {onRemove && (
        <button
          type="button"
          aria-label={t("task.removeAttachment", { name: attachment.name })}
          onClick={() => onRemove(attachment.id)}
          className="absolute top-1.5 right-1.5 grid size-11 place-items-center rounded-full bg-ink/80 text-ink-fg"
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      )}
    </li>
  );
}
