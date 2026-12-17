import { pageMetadata } from "@/app/seo";
import { InstallationView } from "@/app/views/installation-view";

export const metadata = pageMetadata("en", "install");

export default function Installation() {
  return <InstallationView locale="en" />;
}
