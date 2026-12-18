import { Download } from "lucide-react";
import { copy, type Locale } from "./i18n";

const chromeWebStoreUrl = "https://chromewebstore.google.com/detail/jpffcdeaoopjijpmopimmdapbebjdpii";

export function InstallLink({
  locale,
  className = "button",
  onClick,
}: {
  locale: Locale;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <a
      href={chromeWebStoreUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={onClick}
    >
      <Download aria-hidden="true" />
      {copy[locale].common.addToChrome}
    </a>
  );
}
