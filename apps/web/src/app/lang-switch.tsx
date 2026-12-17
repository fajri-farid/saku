"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { copy, switchLocalePath, type Locale } from "./i18n";

export function LangSwitch({ locale }: { locale: Locale }) {
  const pathname = usePathname() || (locale === "id" ? "/id" : "/");
  const t = copy[locale];
  const enHref = switchLocalePath(pathname, "en");
  const idHref = switchLocalePath(pathname, "id");

  return (
    <div className="lang-switch" role="group" aria-label={t.common.languageAria}>
      <Link
        href={enHref}
        hrefLang="en"
        lang="en"
        aria-label="English (EN)"
        aria-current={locale === "en" ? "page" : undefined}
      >
        EN
      </Link>
      <Link
        href={idHref}
        hrefLang="id"
        lang="id"
        aria-label="Bahasa Indonesia (ID)"
        aria-current={locale === "id" ? "page" : undefined}
      >
        ID
      </Link>
    </div>
  );
}
