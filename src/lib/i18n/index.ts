import type { Locale } from "@/types";
import type en from "./en";

export const dictionaries = {
  en: () => import("./en").then((m) => m.default),
  fr: () => import("./fr").then((m) => m.default),
  ar: () => import("./ar").then((m) => m.default),
};

type DeepStringify<T> = { [K in keyof T]: T[K] extends string ? string : DeepStringify<T[K]> };

export type Dictionary = DeepStringify<typeof en>;

export const localeNames: Record<Locale, string> = {
  en: "English",
  fr: "Français",
  ar: "العربية",
};

export const localeDirections: Record<Locale, "ltr" | "rtl"> = {
  en: "ltr",
  fr: "ltr",
  ar: "rtl",
};

export function getDirection(locale: Locale): "ltr" | "rtl" {
  return localeDirections[locale] ?? "ltr";
}

/** Get the dictionary for a locale (server + client safe). */
export async function getDictionary(locale: Locale): Promise<Dictionary> {
  const load = dictionaries[locale] ?? dictionaries.en;
  return load();
}

/** Translate a nested key with variables: t("nav.home") or t("cart.addToCart", { name }) */
export function translate(dict: Dictionary, key: string, vars?: Record<string, string | number>): string {
  const value = key.split(".").reduce<unknown>((acc, part) => {
    if (acc && typeof acc === "object") return (acc as Record<string, unknown>)[part];
    return undefined;
  }, dict);

  if (typeof value !== "string") return key;

  if (vars) {
    return value.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
  }
  return value;
}
