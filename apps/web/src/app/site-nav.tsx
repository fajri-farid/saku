"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { copy, localePath, stripLocale, type Locale } from "./i18n";

const WIDE_QUERY = "(min-width: 53.75em)";

function getNavLinks(locale: Locale) {
  const t = copy[locale];
  return [
    { href: localePath(locale, "/#demo"), base: "/#demo", label: t.common.nav.demo },
    { href: localePath(locale, "/#features"), base: "/#features", label: t.common.nav.features },
    { href: localePath(locale, "/docs"), base: "/docs", label: t.common.nav.docs },
    { href: localePath(locale, "/changelog"), base: "/changelog", label: t.common.nav.changelog },
    { href: localePath(locale, "/#faq"), base: "/#faq", label: t.common.nav.faq },
  ];
}

function isCurrentRoute(basePath: string, base: string) {
  if (base === "/docs") {
    return basePath === "/docs" || basePath.startsWith("/docs/");
  }
  return base === "/changelog" && basePath === "/changelog";
}

export function DesktopNav({ locale }: { locale: Locale }) {
  const pathname = usePathname() || localePath(locale, "/");
  const basePath = stripLocale(pathname);
  const t = copy[locale];
  const links = getNavLinks(locale);

  return (
    <nav className="site-nav desktop-nav" aria-label={t.common.mainNavAria}>
      <ul className="site-menu-inline">
        {links.map(({ href, base, label }) => (
          <li key={base}>
            <Link href={href} aria-current={isCurrentRoute(basePath, base) ? "page" : undefined}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function MobileSheetNav({ locale, repository }: { locale: Locale; repository: string }) {
  const pathname = usePathname() || localePath(locale, "/");
  const basePath = stripLocale(pathname);
  const t = copy[locale];
  const links = getNavLinks(locale);
  const sheetId = useId();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const media = window.matchMedia(WIDE_QUERY);

    const handleClose = () => {
      setOpen(false);
    };

    const handleMediaChange = () => {
      if (media.matches && dialog.open) {
        dialog.close();
      }
    };

    dialog.addEventListener("close", handleClose);
    media.addEventListener("change", handleMediaChange);
    return () => {
      dialog.removeEventListener("close", handleClose);
      media.removeEventListener("change", handleMediaChange);
    };
  }, []);

  const openSheet = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setOpen(true);
  };

  const closeSheet = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setOpen(false);
  };

  const handleBackdropClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      closeSheet();
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="menu-button"
        aria-controls={sheetId}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={openSheet}
      >
        <Menu aria-hidden="true" />
        <span>{t.common.menu}</span>
      </button>

      <dialog
        ref={dialogRef}
        id={sheetId}
        className="mobile-sheet"
        aria-labelledby={titleId}
        onClick={handleBackdropClick}
      >
        <div className="sheet-surface">
          <div className="sheet-header">
            <h2 id={titleId} className="sheet-title">{t.common.navigationTitle}</h2>
            <button
              type="button"
              className="sheet-close"
              onClick={closeSheet}
              autoFocus
            >
              <X aria-hidden="true" />
              <span>{t.common.close}</span>
            </button>
          </div>

          <nav className="sheet-nav" aria-label={t.common.mainNavAria}>
            <ul>
              {links.map(({ href, base, label }) => {
                const current = isCurrentRoute(basePath, base);
                return (
                  <li key={base}>
                    <Link
                      href={href}
                      aria-current={current ? "page" : undefined}
                      onClick={closeSheet}
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="sheet-footer">
            <a
              className="sheet-external"
              href={repository}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeSheet}
            >
              <span>
                {t.common.nav.github}
                <span className="visually-hidden">{t.common.opensNewTab}</span>
              </span>
              <ArrowUpRight aria-hidden="true" />
            </a>
            <Link
              href={localePath(locale, "/docs/installation")}
              className="button sheet-cta"
              onClick={closeSheet}
            >
              <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.9" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="4.15" />
                <path d="M12 7.85h9.1M8.4 14.08 3.8 6.15M15.6 14.08 11 22" />
              </svg>
              {t.common.installLocally}
            </Link>
          </div>
        </div>
      </dialog>
    </>
  );
}
