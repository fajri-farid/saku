import { pageMetadata } from "@/app/seo";
import { PrivacyView } from "@/app/views/privacy-view";

export const metadata = pageMetadata("en", "privacy");

export default function Privacy() {
  return <PrivacyView locale="en" />;
}
