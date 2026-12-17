import type { Metadata } from "next";
import { copy } from "../i18n";
import { PrivacyView } from "../views/privacy-view";

export const metadata: Metadata = {
  title: copy.en.meta.privacyTitle,
  description: copy.en.meta.privacyDescription,
  alternates: { languages: { en: "/privacy", id: "/id/privacy" } },
};

export default function Privacy() {
  return <PrivacyView locale="en" />;
}
