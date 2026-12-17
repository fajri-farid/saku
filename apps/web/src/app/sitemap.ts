import type { MetadataRoute } from "next";
import { locales } from "./i18n";
import { languages, paths } from "./seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(paths).flatMap((path) => {
    const links = languages(path);
    return locales.map((locale) => ({
      url: links[locale],
      alternates: { languages: links },
    }));
  });
}
