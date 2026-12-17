"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { copy, localePath, type Locale } from "./i18n";
import { Kubi, KubiMotionProvider } from "./kubi-motion";
import { repository } from "./navigation";
import { PageShell } from "./shell";

const emptySubscribe = () => () => {};

export function NotFoundView() {
  const pathname = usePathname() || "/";
  const locale: Locale = useSyncExternalStore(
    emptySubscribe,
    () => (pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en"),
    () => "en",
  );

  const t = copy[locale];
  const nf = t.notFound;

  return (
    <PageShell locale={locale} title={t.meta.notFoundTitle}>
      <KubiMotionProvider>
        <section className="wrap missing">
          <Kubi name="not-found" width={200} height={200} priority />
          <p className="eyebrow">404</p>
          <h1>{nf.heading}</h1>
          <p className="missing-copy">{nf.copy}</p>
          <div className="actions">
            <Link href={localePath(locale, "/")} className="button">{nf.backHome}</Link>
            <Link href={localePath(locale, "/docs")} className="button secondary">{nf.readDocs}</Link>
          </div>
          <p className="missing-hint">
            {nf.hintPrefix}{" "}
            <Link href={localePath(locale, "/docs/installation")}>{nf.hintInstall}</Link>{" "}
            {nf.hintOr}{" "}
            <a href={repository + "/issues"} target="_blank" rel="noopener noreferrer">
              {nf.hintReport}
              <span className="visually-hidden">{t.common.opensNewTab}</span>
            </a>.
          </p>
        </section>
      </KubiMotionProvider>
    </PageShell>
  );
}
