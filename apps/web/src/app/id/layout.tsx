import { SiteLayout } from "../site-layout";

export { metadata, viewport } from "../site-layout";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <SiteLayout locale="id">{children}</SiteLayout>;
}
