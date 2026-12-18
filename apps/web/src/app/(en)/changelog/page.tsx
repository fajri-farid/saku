import { pageMetadata } from "@/app/seo";
import { ChangelogView } from "@/app/views/changelog-view";

export const metadata = pageMetadata("en", "changelog");

export default function Changelog() {
  return <ChangelogView locale="en" />;
}
