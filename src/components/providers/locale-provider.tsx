"use client";

import { createContext, useContext, useEffect, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import { translate, type Dictionary } from "@/lib/i18n";
import type { Locale } from "@/types";

type LocaleContextValue = {
  locale: Locale;
  dict: Dictionary;
  t: (key: string, vars?: Record<string, string | number>) => string;
  dir: "ltr" | "rtl";
  setLocale: (locale: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  children,
  locale,
  dict,
}: {
  children: React.ReactNode;
  locale: Locale;
  dict: Dictionary;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const dir: "ltr" | "rtl" = locale === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem("issam-locale", locale);
    } catch {
      /* ignore */
    }
  }, [locale, dir]);

  const value = useMemo(
    () => ({
      locale,
      dict,
      dir,
      t: (key: string, vars?: Record<string, string | number>) => translate(dict, key, vars),
      setLocale: (next: Locale) => {
        try {
          localStorage.setItem("issam-locale", next);
          document.cookie = `locale=${next}; path=/; max-age=${60 * 60 * 24 * 365}`;
        } catch {
          /* ignore */
        }
        router.push(pathname ? `${pathname}?locale=${next}` : `/?locale=${next}`);
      },
    }),
    [locale, dict, dir, pathname, router]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}

export function useT() {
  return useLocale().t;
}
