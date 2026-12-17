import { pageMetadata } from "@/app/seo";
import { DocsView } from "@/app/views/docs-view";

export const metadata = pageMetadata("en", "docs");

export default function Docs() {
  return <DocsView locale="en" />;
}
