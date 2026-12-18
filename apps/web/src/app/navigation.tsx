import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";
import { copy, localePath, type Locale } from "./i18n";
import { LangSwitch } from "./lang-switch";
import { DesktopNav, MobileSheetNav } from "./site-nav";

export const repository = "https://github.com/fajri-farid/saku";

export function Logo({ locale = "en" }: { locale?: Locale }) {
  const t = copy[locale];
  return (
    <Link href={localePath(locale, "/")} aria-label={t.common.homeAria} className="logo">
      <Image src="/lockup.svg" width={126} height={36} alt="Saku" unoptimized loading="eager" />
    </Link>
  );
}

export function InstallLink({ locale = "en" }: { locale?: Locale }) {
  const t = copy[locale];
  return (
    <Link href={localePath(locale, "/docs/installation")} className="button">
      <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.9" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="4.15" />
        <path d="M12 7.85h9.1M8.4 14.08 3.8 6.15M15.6 14.08 11 22" />
      </svg>
      {t.common.installLocally}
    </Link>
  );
}

function StaticDesktopNav({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <nav className="site-nav desktop-nav" aria-label={t.common.mainNavAria}>
      <ul className="site-menu-inline">
        <li><Link href={localePath(locale, "/#demo")}>{t.common.nav.demo}</Link></li>
        <li><Link href={localePath(locale, "/#features")}>{t.common.nav.features}</Link></li>
        <li><Link href={localePath(locale, "/docs")}>{t.common.nav.docs}</Link></li>
        <li><Link href={localePath(locale, "/changelog")}>{t.common.nav.changelog}</Link></li>
        <li><Link href={localePath(locale, "/#faq")}>{t.common.nav.faq}</Link></li>
      </ul>
    </nav>
  );
}

function StaticLangSwitch({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <div className="lang-switch" role="group" aria-label={t.common.languageAria}>
      <Link href="/" hrefLang="en" lang="en" aria-label="English (EN)" aria-current={locale === "en" ? "page" : undefined}>
        EN
      </Link>
      <Link href="/id" hrefLang="id" lang="id" aria-label="Bahasa Indonesia (ID)" aria-current={locale === "id" ? "page" : undefined}>
        ID
      </Link>
    </div>
  );
}

function StaticMenuButton({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <button type="button" className="menu-button" aria-expanded="false" aria-haspopup="dialog">
      <Menu aria-hidden="true" />
      <span>{t.common.menu}</span>
    </button>
  );
}

export function Header({ locale = "en" }: { locale?: Locale }) {
  const t = copy[locale];
  return (
    <header className="site-header-bar">
      <div className="wrap site-header">
        <Logo locale={locale} />
        <Suspense fallback={<StaticDesktopNav locale={locale} />}>
          <DesktopNav locale={locale} />
        </Suspense>
        <div className="header-tools">
          <Suspense fallback={<StaticLangSwitch locale={locale} />}>
            <LangSwitch locale={locale} />
          </Suspense>
          <a
            className="github header-github"
            href={repository}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.common.nav.github}
            <span className="visually-hidden">{t.common.opensNewTab}</span>
            <ArrowUpRight aria-hidden="true" />
          </a>
          <Suspense fallback={<StaticMenuButton locale={locale} />}>
            <MobileSheetNav locale={locale} repository={repository} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
