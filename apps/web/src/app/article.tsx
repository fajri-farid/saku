import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { copy, localePath, type Locale } from "./i18n";
import { repository } from "./navigation";

export function Article({
  locale = "en",
  path,
  title,
  children,
}: {
  locale?: Locale;
  path: string;
  title: string;
  children: ReactNode;
}) {
  const t = copy[locale];
  const guides = [
    ["/docs/installation", t.common.guides.installation],
    ["/docs", t.common.guides.usingSaku],
    ["/privacy", t.common.guides.privacy],
  ] as const;

  return (
    <div className="wrap reading">
      <nav aria-label={t.common.guidesNavAria}>
        {guides.map(([baseHref, label]) => (
          <Link
            key={baseHref}
            href={localePath(locale, baseHref)}
            aria-current={baseHref === path ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <article className="article">
        <h1>{title}</h1>
        {children}
        <a
          className="inline-link"
          href={repository + "/issues"}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t.common.nav.reportIssue}
          <span className="visually-hidden">{t.common.opensNewTab}</span>
          <ArrowUpRight aria-hidden="true" />
        </a>
      </article>
    </div>
  );
}
