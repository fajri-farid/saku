"use client";

import { useEffect } from "react";
import type { Locale } from "./i18n";

export function LocaleSync({ locale, title }: { locale: Locale; title?: string }) {
  useEffect(() => {
    document.documentElement.lang = locale;
    if (title) {
      document.title = title;
    }
  }, [locale, title]);

  return null;
}
