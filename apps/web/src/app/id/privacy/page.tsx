import { pageMetadata } from "@/app/seo";
import { PrivacyView } from "@/app/views/privacy-view";

export const metadata = pageMetadata("id", "privacy");

export default function IdPrivacy() {
  return <PrivacyView locale="id" />;
}
