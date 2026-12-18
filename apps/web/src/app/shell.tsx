import Link from "next/link";
import type { ReactNode } from "react";
import { copy, localePath, type Locale } from "./i18n";
import { LocaleSync } from "./locale-sync";
import { Header, Logo, repository } from "./navigation";

export function PageShell({
  locale,
  title,
  children,
}: {
  locale: Locale;
  title?: string;
  children: ReactNode;
}) {
  const t = copy[locale];
  return (
    <>
      <LocaleSync locale={locale} title={title} />
      <a href="#main" className="skip">{t.common.skipToContent}</a>
      <Header locale={locale} />
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="footer-bar">
        <div className="wrap footer">
          <div className="footer-brand">
            <Logo locale={locale} />
            <p>
              {t.common.madeBy}{" "}
              <a href="https://fajrifarid.com" target="_blank" rel="noopener noreferrer">
                Fajri Farid
                <span className="visually-hidden">{t.common.opensNewTab}</span>
              </a>
            </p>
          </div>
          <nav aria-label={t.common.footerNavAria}>
            <Link href={localePath(locale, "/docs")}>{t.common.nav.docs}</Link>
            <Link href={localePath(locale, "/changelog")}>{t.common.nav.changelog}</Link>
            <Link href={localePath(locale, "/privacy")}>{t.common.nav.privacy}</Link>
            <a href={repository + "/issues"} target="_blank" rel="noopener noreferrer">
              {t.common.nav.reportIssue}
              <span className="visually-hidden">{t.common.opensNewTab}</span>
            </a>
            <a href={repository} target="_blank" rel="noopener noreferrer">
              {t.common.nav.github}
              <span className="visually-hidden">{t.common.opensNewTab}</span>
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
