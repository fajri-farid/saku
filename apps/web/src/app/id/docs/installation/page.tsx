import type { Metadata } from "next";
import { copy } from "../../../i18n";
import { InstallationView } from "../../../views/installation-view";

export const metadata: Metadata = {
  title: copy.id.meta.installTitle,
  description: copy.id.meta.installDescription,
  alternates: { languages: { en: "/docs/installation", id: "/id/docs/installation" } },
};

export default function IdInstallation() {
  return <InstallationView locale="id" />;
}
