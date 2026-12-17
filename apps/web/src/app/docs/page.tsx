import type { Metadata } from "next";
import { copy } from "../i18n";
import { DocsView } from "../views/docs-view";

export const metadata: Metadata = {
  title: copy.en.meta.docsTitle,
  description: copy.en.meta.docsDescription,
  alternates: { languages: { en: "/docs", id: "/id/docs" } },
};

export default function Docs() {
  return <DocsView locale="en" />;
}
