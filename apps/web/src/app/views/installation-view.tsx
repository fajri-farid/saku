import Link from "next/link";
import { Article } from "../article";
import { Commands } from "../docs/installation/commands";
import { copy, localePath, type Locale } from "../i18n";
import { InstallLink } from "../install-link";
import { repository } from "../navigation";
import { PageShell } from "../shell";

const installCommands = `git clone ${repository}.git
cd saku
pnpm install --frozen-lockfile
pnpm build:extension`;

export function InstallationView({ locale }: { locale: Locale }) {
  const t = copy[locale];

  if (locale === "id") {
    return (
      <PageShell locale="id">
        <Article locale="id" path="/docs/installation" title="Pasang Saku di Chrome">
          <p>Pasang Saku dari Chrome Web Store di Chrome desktop.</p>
          <InstallLink locale={locale} />
          <h2>Bangun dari kode sumber</h2>
          <p>
            Untuk memasang build lokal, siapkan Git, Node.js 24, dan pnpm 12.10.1.
          </p>
          <p>
            Jalankan perintah berikut di terminal untuk mengunduh{" "}
            <a href={repository} target="_blank" rel="noopener noreferrer">
              kode sumber
              <span className="visually-hidden">{t.common.opensNewTab}</span>
            </a>{" "}
            dan membangun Saku.
          </p>
          <Commands text={installCommands} locale="id" />
          <h2>Muat build lokal di Chrome</h2>
          <ol>
            <li>Buka <code>chrome://extensions</code> di bilah alamat Chrome.</li>
            <li>Aktifkan <strong>Developer mode</strong> lalu pilih <strong>Load unpacked</strong>.</li>
            <li>Di dalam repositori, pilih folder <code>apps/extension/.output/chrome-mv3</code>. Tampilkan berkas tersembunyi jika folder <code>.output</code> tidak terlihat.</li>
          </ol>
          <h2>Coba pratinjau pertama</h2>
          <p>
            Sematkan Saku ke toolbar dari menu Extensions. Buka situs web atau localhost, lalu klik ikon Saku. Tekan <kbd>Esc</kbd> untuk kembali ke halaman asli.
          </p>
          <p>
            Jika pratinjau tidak terbuka, lihat batasan situs di <Link href={localePath("id", "/docs")}>Cara pakai Saku</Link>.
          </p>
          <h2>Setelah mengubah kode</h2>
          <p>
            Jalankan <code>pnpm build:extension</code> dari root repositori. Buka <code>chrome://extensions</code>, klik <strong>Reload</strong> pada entri Saku, lalu muat ulang halaman uji dan buka Saku kembali.
          </p>
        </Article>
      </PageShell>
    );
  }

  return (
    <PageShell locale="en">
      <Article locale="en" path="/docs/installation" title="Install Saku in Chrome">
        <p>Install Saku from the Chrome Web Store in desktop Chrome.</p>
        <InstallLink locale={locale} />
        <h2>Build from source</h2>
        <p>To install a local build, you’ll need Git, Node.js 24 and pnpm 12.10.1.</p>
        <p>
          Run these commands in a terminal to download the{" "}
          <a href={repository} target="_blank" rel="noopener noreferrer">
            source code
            <span className="visually-hidden">{t.common.opensNewTab}</span>
          </a>{" "}
          and build Saku.
        </p>
        <Commands text={installCommands} locale="en" />
        <h2>Load the local build in Chrome</h2>
        <ol>
          <li>Enter <code>chrome://extensions</code> in Chrome’s address bar.</li>
          <li>Turn on <strong>Developer mode</strong> and select <strong>Load unpacked</strong>.</li>
          <li>Inside the repository, choose <code>apps/extension/.output/chrome-mv3</code>. Show hidden files if you can’t see the <code>.output</code> folder.</li>
        </ol>
        <h2>Try your first preview</h2>
        <p>Pin Saku to the toolbar from the Extensions menu. Open a website or localhost and click the Saku icon. Press <kbd>Esc</kbd> to return to your page.</p>
        <p>If a preview won’t open, see <Link href="/docs">Using Saku</Link> for site restrictions.</p>
        <h2>After a code change</h2>
        <p>Run <code>pnpm build:extension</code> from the repository root. Open <code>chrome://extensions</code>, click <strong>Reload</strong> on Saku’s entry, then refresh your test page and reopen Saku.</p>
      </Article>
    </PageShell>
  );
}
