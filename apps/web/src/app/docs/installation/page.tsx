import type { Metadata } from "next";
import { copy } from "../../i18n";
import { InstallationView } from "../../views/installation-view";

export const metadata: Metadata = {
  title: copy.en.meta.installTitle,
  description: copy.en.meta.installDescription,
  alternates: { languages: { en: "/docs/installation", id: "/id/docs/installation" } },
};

export default function Installation() {
  return <InstallationView locale="en" />;
}
