import { pageMetadata } from "@/app/seo";
import { InstallationView } from "@/app/views/installation-view";

export const metadata = pageMetadata("id", "install");

export default function IdInstallation() {
  return <InstallationView locale="id" />;
}
