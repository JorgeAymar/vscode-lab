"use client";

import { createContext, useContext, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import {
  DEFAULT_LOCALE,
  dictionaries,
  isLocale,
  type Dictionary,
  type Locale,
} from "@/lib/i18n/dictionaries";

type LanguageContextValue = {
  locale: Locale;
  t: Dictionary;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const raw = session?.user?.language;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;

  const value = useMemo<LanguageContextValue>(
    () => ({ locale, t: dictionaries[locale] }),
    [locale],
  );

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return { locale: DEFAULT_LOCALE, t: dictionaries[DEFAULT_LOCALE] };
  }
  return ctx;
}

export function useT(): Dictionary {
  return useLanguage().t;
}
