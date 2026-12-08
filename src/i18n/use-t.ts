"use client";

import { useCallback } from "react";
import { useUiStore } from "@/stores/ui-store";
import { translate, type TranslateParams, type TranslationKey } from "./index";

/** `const t = useT(); t("shell.resetDemo")` — bound to the active locale. */
export function useT() {
  const locale = useUiStore((s) => s.locale);
  return useCallback(
    (key: TranslationKey, params?: TranslateParams) => translate(locale, key, params),
    [locale],
  );
}
