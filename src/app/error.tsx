"use client";

import { ErrorState } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <ErrorState
      description="An unexpected error occurred. If it persists, reset the demo data from your profile."
      onRetry={reset}
    />
  );
}
