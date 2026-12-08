import { EmptyState, LinkButton } from "@/components/ui";
import { messages } from "@/i18n";

export default function NotFound() {
  return (
    <EmptyState
      title={messages.shell.notFoundTitle}
      description={messages.shell.notFoundBody}
      action={<LinkButton href="/">{messages.shell.backHome}</LinkButton>}
    />
  );
}
