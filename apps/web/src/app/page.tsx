import type { Metadata } from "next";
import { copy } from "./i18n";
import { HomeView } from "./views/home-view";

export const metadata: Metadata = {
  title: { absolute: copy.en.meta.homeTitle },
  description: copy.en.meta.homeDescription,
  alternates: { languages: { en: "/", id: "/id" } },
};

export default function Home() {
  return <HomeView locale="en" />;
}
