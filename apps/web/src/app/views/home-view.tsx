import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Plus, X } from "lucide-react";
import { BeforeGraphic } from "../before-graphic";
import { Demo } from "../demo";
import { HeroPocket } from "../hero-pocket";
import { copy, localePath, type Locale } from "../i18n";
import { InstallLink } from "../install-link";
import { Kubi, KubiMotionProvider, ViewportSpotlight } from "../kubi-motion";
import { repository } from "../navigation";
import { ScrollChoreography } from "../scroll-motion";
import { languages, origin } from "../seo";
import { PageShell } from "../shell";

const CHROME_PERMISSIONS = ["activeTab", "scripting", "storage"] as const;

export function HomeView({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const h = t.home;
  const url = languages("/")[locale];
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Saku",
    url: origin,
    inLanguage: ["en", "id"],
    about: {
      "@type": "SoftwareApplication",
      "@id": `${origin}/#saku`,
      name: "Saku",
      url,
      description: t.meta.homeDescription,
      applicationCategory: "DeveloperApplication",
      softwareRequirements: "Google Chrome for desktop",
      image: `${origin}/saku-${locale}.png`,
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
      sameAs: repository,
    },
  };

  return (
    <PageShell locale={locale}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <KubiMotionProvider>
        <ScrollChoreography />

        <section className="wrap hero">
          <div className="hero-copy">
            <h1>
              {h.heroLine1} <br />
              {h.heroLine2Prefix}
              <span>
                {h.heroAccentWord}
                <svg viewBox="0 0 290 24" aria-hidden="true" preserveAspectRatio="none">
                  <path
                    d="M5 18Q121 -4 284 11Q192 5 28 21"
                    pathLength={100}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              .
            </h1>
            <p>{h.heroLead}</p>
            <div className="actions">
              <InstallLink locale={locale} />
              <a className="button secondary" href="#demo">
                {h.watchDemo}
              </a>
            </div>
            <small>{h.freeNote}</small>
          </div>
          <HeroPocket peekLabel={h.heroPeekAria} />
        </section>

        <Demo locale={locale} />

        <section className="section compare-section" id="why" aria-labelledby="compare-heading">
          <div className="wrap">
            <div className="section-intro compare-intro" data-reveal="up">
              <h2 id="compare-heading">{h.compare.heading}</h2>
              <p>{h.compare.lead}</p>
            </div>

            <div className="compare-grid">
              <article
                className="compare-panel compare-before"
                data-reveal="left"
                style={{ "--reveal-delay": "60ms" } as CSSProperties}
              >
                <div className="compare-panel-head">
                  <span className="compare-tag">{h.compare.beforeTag}</span>
                  <h3>{h.compare.beforeTitle}</h3>
                </div>
                <div className="compare-visual">
                  <BeforeGraphic locale={locale} />
                </div>
                <ul className="compare-points">
                  {h.compare.beforePoints.map((point) => (
                    <li key={point}>
                      <X aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article
                className="compare-panel compare-after"
                data-reveal="right"
                style={{ "--reveal-delay": "160ms" } as CSSProperties}
              >
                <div className="compare-panel-head">
                  <span className="compare-tag compare-tag-after">{h.compare.afterTag}</span>
                  <h3>{h.compare.afterTitle}</h3>
                </div>
                <div className="compare-visual compare-visual-after">
                  <Image
                    src="/after-saku.png"
                    width={960}
                    height={620}
                    alt={h.compare.afterAlt}
                    unoptimized
                  />
                </div>
                <ul className="compare-points">
                  {h.compare.afterPoints.map((point) => (
                    <li key={point}>
                      <Check aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className="section showcase-section" id="features" aria-labelledby="features-heading">
          <div className="wrap">
            <div className="section-intro showcase-intro" data-reveal="up">
              <h2 id="features-heading">{h.showcase.heading}</h2>
              <p>{h.showcase.lead}</p>
            </div>

            <div className="spotlight-list">
              {h.showcase.spotlights.map((item) => {
                if (item.id === "viewport") {
                  return (
                    <ViewportSpotlight key={item.id} locale={locale} item={item} />
                  );
                }

                return (
                  <article key={item.id} className="spotlight">
                    <div className="spotlight-media" data-reveal="left">
                      <Image
                        src={item.image}
                        width={1120}
                        height={700}
                        alt={item.alt}
                        unoptimized
                      />
                    </div>
                    <div
                      className="spotlight-copy"
                      data-reveal="right"
                      style={{ "--reveal-delay": "100ms" } as CSSProperties}
                    >
                      {item.id === "library" && (
                        <div
                          className="spotlight-mascot"
                          aria-hidden="true"
                          data-reveal="pop"
                          style={{ "--reveal-delay": "180ms" } as CSSProperties}
                        >
                          <Kubi name="searching" width={88} height={88} />
                        </div>
                      )}
                      {item.id === "capture" && (
                        <div
                          className="spotlight-mascot"
                          aria-hidden="true"
                          data-reveal="pop"
                          style={{ "--reveal-delay": "180ms" } as CSSProperties}
                        >
                          <Kubi name="screenshot" width={88} height={88} />
                        </div>
                      )}
                      <h3>{item.title}</h3>
                      <p>{item.copy}</p>
                      <p className="spotlight-spec">{item.spec}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          className="section architecture-section"
          id="local-first"
          aria-labelledby="architecture-heading"
        >
          <div className="wrap">
            <div className="architecture-band" data-reveal="scale">
              <div className="architecture-intro" data-reveal="up">
                <Image
                  src="/kubi/mark-white.svg"
                  width={40}
                  height={40}
                  alt=""
                  className="architecture-mark"
                  unoptimized
                />
                <h2 id="architecture-heading">{h.architecture.heading}</h2>
                <p>{h.architecture.lead}</p>

                <div className="architecture-perms">
                  <span className="architecture-perms-label">
                    {h.architecture.permissionsLabel}
                  </span>
                  <ul className="architecture-perm-list">
                    {CHROME_PERMISSIONS.map((perm, index) => (
                      <li
                        key={perm}
                        data-reveal="pop"
                        style={
                          {
                            "--reveal-delay": `${90 + index * 65}ms`,
                          } as CSSProperties
                        }
                      >
                        <code>{perm}</code>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="architecture-actions">
                  <Link
                    href={localePath(locale, "/privacy")}
                    className="architecture-link"
                  >
                    {h.architecture.privacyLink}
                  </Link>
                </div>
              </div>

              <ul className="architecture-list">
                {h.architecture.items.map((item, index) => (
                  <li
                    key={item.id}
                    className="architecture-row"
                    data-reveal="right"
                    style={
                      { "--reveal-delay": `${80 + index * 80}ms` } as CSSProperties
                    }
                  >
                    <div className="architecture-kubi" aria-hidden="true">
                      <Kubi name={item.kubi} width={76} height={76} />
                    </div>
                    <div className="architecture-row-copy">
                      <h3>{item.title}</h3>
                      <p>{item.copy}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="section faq-section" id="faq" aria-labelledby="faq-heading">
          <div className="wrap faq">
            <div className="faq-lead" data-reveal="up">
              <h2 id="faq-heading">{h.faq.heading}</h2>
              <p className="faq-lead-copy">{h.faq.lead}</p>
              <Link href={localePath(locale, "/privacy")} className="inline-link">
                {h.faq.privacyLink}
              </Link>
              <div
                className="faq-kubi"
                aria-hidden="true"
                data-reveal="pop"
                style={{ "--reveal-delay": "150ms" } as CSSProperties}
              >
                <Kubi name="idea" width={144} height={144} />
              </div>
            </div>
            <div className="faq-list">
              {h.faq.items.map(({ question, answer }, index) => (
                <details
                  key={question}
                  data-reveal="up"
                  style={
                    { "--reveal-delay": `${60 + index * 60}ms` } as CSSProperties
                  }
                >
                  <summary>
                    <span>{question}</span>
                    <Plus aria-hidden="true" />
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="closing-section">
          <div className="wrap">
            <div className="closing" data-reveal="scale">
              <div
                className="closing-mascot"
                aria-hidden="true"
                data-reveal="pop"
                style={{ "--reveal-delay": "140ms" } as CSSProperties}
              >
                <Kubi name="thanks" width={155} height={155} />
              </div>
              <div className="closing-copy">
                <h2>{h.closing.heading}</h2>
                <p>
                  {h.closing.leadPrefix}{" "}
                  <a href={repository + "/issues"} target="_blank" rel="noopener noreferrer">
                    {h.closing.linkLabel}
                    <span className="visually-hidden">{t.common.opensNewTab}</span>
                  </a>
                </p>
              </div>
              <InstallLink locale={locale} />
            </div>
          </div>
        </section>
      </KubiMotionProvider>
    </PageShell>
  );
}
