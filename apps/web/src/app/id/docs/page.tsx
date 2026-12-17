import type { Metadata } from "next";
import { copy } from "../../i18n";
import { DocsView } from "../../views/docs-view";

export const metadata: Metadata = {
  title: copy.id.meta.docsTitle,
  description: copy.id.meta.docsDescription,
  alternates: { languages: { en: "/docs", id: "/id/docs" } },
};

export default function IdDocs() {
  return <DocsView locale="id" />;
}
