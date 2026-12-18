import Link from "next/link";
import { Info } from "lucide-react";
import { copy, localePath, type Locale } from "../i18n";
import { InstallLink } from "../install-link";
import { Kubi, KubiMotionProvider } from "../kubi-motion";
import { ReleaseVideo } from "../release-video";
import { PageShell } from "../shell";

export function ChangelogView({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const c = t.changelog;

  return (
    <PageShell locale={locale} title={t.meta.changelogTitle}>
      <KubiMotionProvider>
        <div className="changelog-page">
          <header className="wrap changelog-hero">
            <h1>{c.heading}</h1>
            <div className="changelog-mascot" aria-hidden="true">
              <Kubi name="hello" width={120} height={120} />
            </div>
          </header>

          <div className="wrap changelog-timeline">
            {c.releases.map((release) => (
              <article
                key={release.version}
                id={release.version}
                className="release-row"
              >
                <header className="release-rail">
                  <div className="release-rail-top">
                    <h2 className="release-version">{release.version}</h2>
                    <span className="release-tag">{release.tag}</span>
                  </div>
                  <time className="release-date" dateTime={release.date}>
                    {release.dateLabel}
                  </time>
                </header>

                <div className="release-content">
                  <p className="release-summary">{release.summary}</p>

                  <ReleaseVideo
                    locale={locale}
                    mp4="/saku-demo.mp4"
                    webm="/saku-demo.webm"
                    poster={release.image}
                    ariaLabel={t.home.demo.videoAria}
                    posterAlt={release.imageAlt}
                    caption={release.imageCaption}
                  />

                  <div className="release-chapters">
                    {release.sections.map((section) => (
                      <section key={section.id} className="release-chapter">
                        <h3>{section.title}</h3>
                        <ul className="release-items">
                          {section.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>

                  <div className="release-notes">
                    <div className="release-notes-lead">
                      <Info aria-hidden="true" />
                      <h3>{release.notesTitle}</h3>
                    </div>
                    <ul className="release-notes-list">
                      {release.notes.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="wrap changelog-cta-wrap">
            <section className="closing" aria-labelledby="changelog-try-heading">
              <div className="closing-mascot" aria-hidden="true">
                <Kubi name="thanks" width={155} height={155} />
              </div>
              <div className="closing-copy">
                <h2 id="changelog-try-heading">{c.tryHeading}</h2>
                <p>
                  {c.tryDescription}{" "}
                  <Link href={localePath(locale, "/docs")}>{c.readDocs}</Link>
                </p>
              </div>
              <InstallLink locale={locale} />
            </section>
          </div>
        </div>
      </KubiMotionProvider>
    </PageShell>
  );
}
