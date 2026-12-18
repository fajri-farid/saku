import type { Metadata } from "next";
import { copy, localePath, type Locale } from "./i18n";

export const origin = "https://saku.fajrifarid.com";
export const paths = {
  home: "/",
  docs: "/docs",
  install: "/docs/installation",
  changelog: "/changelog",
  privacy: "/privacy",
} as const;

export function languages(path: string) {
  return {
    en: origin + path,
    id: origin + localePath("id", path),
    "x-default": origin + path,
  };
}

export function pageMetadata(locale: Locale, page: keyof typeof paths): Metadata {
  const meta = copy[locale].meta;
  const title = meta[`${page}Title`];
  const description = meta[`${page}Description`];
  const links = languages(paths[page]);
  const image = {
    url: `${origin}/saku-${locale}.png`,
    width: 1200,
    height: 630,
    type: "image/png",
    alt: meta.imageAlt,
  };

  return {
    title,
    description,
    robots: { index: true, follow: true, "max-image-preview": "large" },
    alternates: { canonical: links[locale], languages: links },
    openGraph: {
      type: "website",
      siteName: "Saku",
      url: links[locale],
      locale: locale === "en" ? "en_US" : "id_ID",
      alternateLocale: locale === "en" ? "id_ID" : "en_US",
      title,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
