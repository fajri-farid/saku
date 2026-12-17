import { SiteLayout, metadata as defaults } from "./site-layout";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { copy } from "./i18n";
import { repository } from "./navigation";
import { NotFoundView } from "./not-found-view";
import { PageShell } from "./shell";

function StaticNotFound() {
  const t = copy.en;
  const nf = t.notFound;
  return (
    <PageShell locale="en">
      <section className="wrap missing">
        <Image src="/kubi/motion/not-found.svg" width={200} height={200} alt="" unoptimized />
        <p className="eyebrow">404</p>
        <h1>{nf.heading}</h1>
        <p className="missing-copy">{nf.copy}</p>
        <div className="actions">
          <Link href="/" className="button">{nf.backHome}</Link>
          <Link href="/docs" className="button secondary">{nf.readDocs}</Link>
        </div>
        <p className="missing-hint">
          {nf.hintPrefix}{" "}
          <Link href="/docs/installation">{nf.hintInstall}</Link>{" "}
          {nf.hintOr}{" "}
          <a href={repository + "/issues"} target="_blank" rel="noopener noreferrer">
            {nf.hintReport}
            <span className="visually-hidden">{t.common.opensNewTab}</span>
          </a>.
        </p>
      </section>
    </PageShell>
  );
}

export const metadata = {
  ...defaults,
  title: copy.en.meta.notFoundTitle,
};

export default function NotFound() {
  return (
    <SiteLayout locale="en">
      <Suspense fallback={<StaticNotFound />}>
        <NotFoundView />
      </Suspense>
    </SiteLayout>
  );
}
