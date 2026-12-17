import { pageMetadata } from "@/app/seo";
import { DocsView } from "@/app/views/docs-view";

export const metadata = pageMetadata("id", "docs");

export default function IdDocs() {
  return <DocsView locale="id" />;
}
