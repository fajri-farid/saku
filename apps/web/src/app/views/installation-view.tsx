import Link from "next/link";
import { Article } from "../article";
import { Commands } from "../docs/installation/commands";
import { copy, localePath, type Locale } from "../i18n";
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
        <Article locale="id" path="/docs/installation" title="Pasang Saku lokal">
          <p>
            Anda memerlukan Chrome desktop, Git, Node.js 24, dan pnpm 12.10.1. Ekstensi berjalan terpisah dari situs web ini.
          </p>
          <h2>1. Bangun ekstensi</h2>
          <p>
            Jalankan perintah berikut di terminal untuk mengunduh{" "}
            <a href={repository} target="_blank" rel="noopener noreferrer">
              kode sumber
              <span className="visually-hidden">{t.common.opensNewTab}</span>
            </a>{" "}
            dan membangun Saku.
          </p>
          <Commands text={installCommands} locale="id" />
          <h2>2. Muat di Chrome</h2>
          <ol>
            <li>Buka <code>chrome://extensions</code> di bilah alamat Chrome.</li>
            <li>Aktifkan <strong>Developer mode</strong> lalu pilih <strong>Load unpacked</strong>.</li>
            <li>Di dalam repositori, pilih folder <code>apps/extension/.output/chrome-mv3</code>. Tampilkan berkas tersembunyi jika folder <code>.output</code> tidak terlihat.</li>
            <li>Buka menu Extensions di Chrome dan sematkan Saku ke toolbar.</li>
          </ol>
          <h2>3. Coba pratinjau pertama</h2>
          <p>
            Buka halaman HTTP atau HTTPS, termasuk localhost, lalu klik ikon saku. Coba putar perangkat dan tekan <kbd>Esc</kbd> untuk kembali ke tab asli.
          </p>
          <p>
            Jika muncul lencana peringatan, pindah ke halaman web biasa. Untuk halaman yang diblokir dan batasan lainnya, baca <Link href={localePath("id", "/docs")}>Cara pakai Saku</Link>.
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
      <Article locale="en" path="/docs/installation" title="Install Saku locally">
        <p>You’ll need desktop Chrome, Git, Node.js 24 and pnpm 12.10.1. The extension runs independently of the website.</p>
        <h2>1. Build the extension</h2>
        <p>
          Run these commands in a terminal to download the{" "}
          <a href={repository} target="_blank" rel="noopener noreferrer">
            source code
            <span className="visually-hidden">{t.common.opensNewTab}</span>
          </a>{" "}
          and build Saku.
        </p>
        <Commands text={installCommands} locale="en" />
        <h2>2. Load it in Chrome</h2>
        <ol>
          <li>Enter <code>chrome://extensions</code> in Chrome’s address bar.</li>
          <li>Turn on <strong>Developer mode</strong> and select <strong>Load unpacked</strong>.</li>
          <li>Inside the repository, choose <code>apps/extension/.output/chrome-mv3</code>. Show hidden files if you can’t see the <code>.output</code> folder.</li>
          <li>Open Chrome’s Extensions menu and pin Saku to the toolbar.</li>
        </ol>
        <h2>3. Try your first preview</h2>
        <p>Open an HTTP or HTTPS page, including localhost, and click the pocket icon. Try rotating the device and pressing <kbd>Esc</kbd> to return to the tab.</p>
        <p>If you see a warning badge, switch to a regular website. For blocked pages and other restrictions, see <Link href="/docs">Using Saku</Link>.</p>
        <h2>After a code change</h2>
        <p>Run <code>pnpm build:extension</code> from the repository root. Open <code>chrome://extensions</code>, click <strong>Reload</strong> on Saku’s entry, then refresh your test page and reopen Saku.</p>
      </Article>
    </PageShell>
  );
}
