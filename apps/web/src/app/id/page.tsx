import { pageMetadata } from "@/app/seo";
import { HomeView } from "@/app/views/home-view";

export const metadata = pageMetadata("id", "home");

export default function IdHome() {
  return <HomeView locale="id" />;
}
