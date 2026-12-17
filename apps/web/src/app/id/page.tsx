import type { Metadata } from "next";
import { copy } from "../i18n";
import { HomeView } from "../views/home-view";

export const metadata: Metadata = {
  title: { absolute: copy.id.meta.homeTitle },
  description: copy.id.meta.homeDescription,
  alternates: { languages: { en: "/", id: "/id" } },
};

export default function IdHome() {
  return <HomeView locale="id" />;
}
