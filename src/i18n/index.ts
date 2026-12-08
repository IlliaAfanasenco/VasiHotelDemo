import { en } from "./en";

/**
 * Centralized localization.
 *
 *  - `en.ts` is the source of truth and defines the dictionary shape.
 *  - Keys are typed dotted paths (`"shell.resetDemo"`); a typo is a compile error.
 *  - Other locales may be partial: missing keys fall back to English.
 *  - Components use `useT()` (client) or `translate()` (anywhere).
 *
 * To add a language: create `xx.ts` exporting a `DeepPartial<Dictionary>`,
 * add its code to `LOCALES`, register it in `dictionaries`.
 */

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly Widen<U>[]
    : { [K in keyof T]: Widen<T[K]> };

export type Dictionary = Widen<typeof en>;
export type DeepPartial<T> = { [K in keyof T]?: DeepPartial<T[K]> };

type LeafPaths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : T[K] extends readonly unknown[]
      ? never
      : LeafPaths<T[K], `${P}${K}.`>;
}[keyof T & string];

export type TranslationKey = LeafPaths<Dictionary>;

export const LOCALES = ["en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

const dictionaries: Record<Locale, DeepPartial<Dictionary>> = { en };

function lookup(dict: unknown, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split(".")) {
    if (typeof node !== "object" || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : undefined;
}

export type TranslateParams = Record<string, string | number>;

/** Resolve a key for a locale, falling back to English, then to the key itself. */
export function translate(
  locale: Locale,
  key: TranslationKey,
  params?: TranslateParams,
): string {
  const text = lookup(dictionaries[locale], key) ?? lookup(en, key) ?? key;
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? `{${name}}`));
}

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return dictionaries[locale] as Dictionary;
}

/**
 * Default-locale dictionary for structured copy (module labels, lists).
 * Prefer `t()` for plain strings; use this where arrays are needed.
 */
export const messages: Dictionary = getDictionary();
