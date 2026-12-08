"use client";

import { Camera, Mic, Square, Video, type LucideIcon } from "lucide-react";
import { useCallback, useRef } from "react";
import { AttachmentGallery } from "@/components/shared/attachment-view";
import { useDb, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { fileToSmallDataUrl } from "@/lib/image";
import { useVoiceRecorder } from "@/platform/use-voice-recorder";
import { addTaskMedia, addTaskPhoto, getTaskMedia, removeAttachment } from "@/services/task-service";
import { toast } from "@/stores/toast-store";

const MAX_VIDEO_BYTES = 30 * 1024 * 1024;

export function TaskAttachments({ taskId, editable }: { taskId: string; editable: boolean }) {
  const t = useT();
  const db = useDb();
  const { user } = useSession();
  const items = getTaskMedia(db, taskId);
  const photoRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);

  const onVoice = useCallback(
    (blob: Blob) => void addTaskMedia(taskId, user.id, "voice-note", blob),
    [taskId, user.id],
  );
  const voice = useVoiceRecorder(onVoice);

  if (!editable && !items.length) return null;

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.type.startsWith("video/")) {
        if (file.size > MAX_VIDEO_BYTES) return toast.error(t("task.videoTooLarge"));
        await addTaskMedia(taskId, user.id, file.name || "video", file);
      } else {
        await addTaskPhoto(taskId, user.id, file.name || "photo.jpg", await fileToSmallDataUrl(file));
      }
    } catch {
      toast.error(t("task.photoFailed"));
    }
  }

  async function toggleVoice() {
    if (voice.recording) return voice.stop();
    if (!(await voice.start())) toast.info(t("task.voiceUnavailable"));
  }

  const clock = `0:${String(voice.seconds).padStart(2, "0")}`;

  return (
    <section aria-labelledby="media-h">
      <h2 id="media-h" className="mb-2 font-display text-xl">
        {t("task.attachments")}
      </h2>
      {editable && (
        <div className="mb-3 grid grid-cols-3 gap-2">
          <input ref={photoRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden onChange={onFile} />
          <input ref={videoRef} type="file" accept="video/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden onChange={onFile} />
          <CaptureButton icon={Camera} label={t("task.addPhoto")} onClick={() => photoRef.current?.click()} />
          <CaptureButton icon={Video} label={t("task.addVideo")} onClick={() => videoRef.current?.click()} />
          <CaptureButton
            icon={voice.recording ? Square : Mic}
            label={voice.recording ? t("task.stopVoice", { time: clock }) : t("task.addVoice")}
            active={voice.recording}
            onClick={toggleVoice}
          />
        </div>
      )}
      <AttachmentGallery items={items} onRemove={editable ? (id) => void removeAttachment(id) : undefined} />
    </section>
  );
}

function CaptureButton({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-xl px-1 text-center text-sm leading-tight",
        active ? "bg-danger text-white" : "bg-surface shadow-sm active:bg-surface-muted",
      )}
    >
      <Icon className={cn("size-6", !active && "text-accent-strong", active && "animate-pulse")} strokeWidth={1.7} aria-hidden />
      {label}
    </button>
  );
}
