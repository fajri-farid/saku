import type { Metadata } from "next";
import { copy } from "../../i18n";
import { PrivacyView } from "../../views/privacy-view";

export const metadata: Metadata = {
  title: copy.id.meta.privacyTitle,
  description: copy.id.meta.privacyDescription,
  alternates: { languages: { en: "/privacy", id: "/id/privacy" } },
};

export default function IdPrivacy() {
  return <PrivacyView locale="id" />;
}
