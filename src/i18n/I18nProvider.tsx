import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { en } from "./en";
import type { TranslationKey } from "./en";
import { ne } from "./ne";

export type Language = "en" | "ne";

const STORAGE_KEY = "portfolio-lang";
const dictionaries: Record<Language, Record<TranslationKey, string>> = { en, ne };

type I18nValue = {
  language: Language;
  toggleLanguage: () => void;
  // t("projects.shown", { n: 3 }) replaces {n} in the text.
  t: (key: TranslationKey, values?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nValue | null>(null);

function readInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "ne") return saved;
  } catch {
    // Storage may be blocked; default to English.
  }
  return "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(readInitialLanguage);

  // <html lang="ne"> lets the browser pick Devanagari fonts and lets CSS adjust typography.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = useCallback(() => {
    setLanguage((current) => {
      const next: Language = current === "en" ? "ne" : "en";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // The choice still applies for this visit.
      }
      return next;
    });
  }, []);

  const value = useMemo<I18nValue>(() => {
    const dictionary = dictionaries[language];
    return {
      language,
      toggleLanguage,
      t: (key, values) => {
        let text: string = dictionary[key] ?? en[key];
        if (values) {
          for (const [name, replacement] of Object.entries(values)) {
            text = text.replaceAll(`{${name}}`, String(replacement));
          }
        }
        return text;
      },
    };
  }, [language, toggleLanguage]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used inside <I18nProvider>");
  return context;
}
