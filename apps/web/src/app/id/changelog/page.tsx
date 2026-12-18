import { pageMetadata } from "@/app/seo";
import { ChangelogView } from "@/app/views/changelog-view";

export const metadata = pageMetadata("id", "changelog");

export default function IdChangelog() {
  return <ChangelogView locale="id" />;
}
