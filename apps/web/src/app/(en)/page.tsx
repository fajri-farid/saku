import { pageMetadata } from "@/app/seo";
import { HomeView } from "@/app/views/home-view";

export const metadata = pageMetadata("en", "home");

export default function Home() {
  return <HomeView locale="en" />;
}
