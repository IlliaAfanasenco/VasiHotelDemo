"use client";

import { Lock } from "lucide-react";
import { useState } from "react";
import { Button, Modal, Textarea } from "@/components/ui";
import { confidentialMessageSchema } from "@/domain/schemas";
import { useDb, useSession } from "@/hooks/use-demo";
import { messages } from "@/i18n";
import { useT } from "@/i18n/use-t";
import { sendConfidentialMessage } from "@/services/conversation-service";
import { toast } from "@/stores/toast-store";
import { useUiStore } from "@/stores/ui-store";

export function ConfidentialModal() {
  const open = useUiStore((s) => s.confidentialOpen);
  const setOpen = useUiStore((s) => s.setConfidentialOpen);
  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title={messages.shell.confidentialTitle}
      description={messages.shell.confidentialHint}
    >
      {/* Mounted only while open so the form state resets on every opening. */}
      <ConfidentialForm onDone={() => setOpen(false)} />
    </Modal>
  );
}

function ConfidentialForm({ onDone }: { onDone: () => void }) {
  const t = useT();
  const db = useDb();
  const { user } = useSession();
  const [body, setBody] = useState("");
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = confidentialMessageSchema.safeParse({ body });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setSending(true);
    try {
      await sendConfidentialMessage(db, user.id, parsed.data.body);
      toast.success(t("shell.confidentialSent"));
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("shell.confidentialError"));
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Textarea
        label={t("shell.confidentialLabel")}
        value={body}
        error={error}
        onChange={(e) => {
          setBody(e.target.value);
          setError(undefined);
        }}
        data-autofocus
      />
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onDone}>
          {t("shell.cancel")}
        </Button>
        <Button type="submit" className="flex-[2]" loading={sending}>
          <Lock className="size-4" aria-hidden />
          {t("shell.confidentialSubmit")}
        </Button>
      </div>
    </form>
  );
}
