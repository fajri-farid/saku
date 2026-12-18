import Link from "next/link";
import { Article } from "../article";
import { localePath, type Locale } from "../i18n";
import { InstallLink } from "../install-link";
import { PageShell } from "../shell";

export function DocsView({ locale }: { locale: Locale }) {
  if (locale === "id") {
    return (
      <PageShell locale="id">
        <Article locale="id" path="/docs" title="Cara pakai Saku">
          <p>
            Buka situs web di Chrome desktop, lalu klik ikon saku di toolbar. Saku membuka salinan baru dari URL aktif di dalam bingkai perangkat.
          </p>
          <InstallLink locale="id" />
          <h2>Pilih layar</h2>
          <p>
            Buka <strong>Device library</strong> untuk mencari 40 preset ponsel dan tablet berdasarkan model, merek, atau dimensi. Untuk menguji breakpoint tertentu, masukkan lebar dan tinggi di <strong>Viewport settings</strong> lalu pilih <strong>Apply</strong>. Setiap nilai harus bilangan bulat antara 1 sampai 16.384.
          </p>
          <p>
            Coba lebar 375 piksel CSS, lalu 390. Periksa apakah label yang panjang masih muat. Putar perangkat untuk melihat bagaimana tata letak menyesuaikan tinggi layar yang lebih pendek.
          </p>
          <h2>Membaca ukuran viewport</h2>
          <p>
            Pada preset iPhone 17 Pro, layar berukuran 402 × 874 piksel CSS. Simulasi browser menyisakan 402 × 714 untuk halaman web. Matikan <strong>Show system bars</strong> untuk memakai tinggi layar penuh.
          </p>
          <p>
            <strong>Show frame</strong> mengatur tampilan bingkai perangkat. Zoom dan <strong>Fit to window</strong> mengubah skala visual tanpa mengubah dimensi CSS. Saku memakai mesin render, input, dan kerapatan piksel Chrome desktop. Uji gestur sentuh dan perilaku khusus browser pada perangkat asli.
          </p>
          <h2>Muat ulang atau keluar</h2>
          <p>
            Muat ulang pratinjau setelah mengedit situs Anda. Untuk berpindah situs, gunakan bilah alamat Chrome. Untuk kembali ke halaman asli, tutup panel yang terbuka lalu tekan <kbd>Esc</kbd> atau pilih <strong>Exit simulator</strong>. Unduh tangkapan layar atau rekaman terlebih dahulu.
          </p>
          <h2>Simpan tangkapan layar</h2>
          <p>
            Sesuaikan perangkat ke jendela lalu pilih <strong>Screenshot</strong>. Anda dapat menyertakan bingkai, mengambil area situs saja, menambahkan latar, atau menangkap halaman penuh. Tinjau hasilnya, lalu unduh sebagai PNG, WebP, atau JPEG, atau salin langsung sebagai PNG.
          </p>
          <p>
            Tangkapan halaman penuh menggulir dokumen lalu mengembalikan posisi Anda. Elemen dengan posisi tetap (fixed) dapat tampil berulang. Untuk area gulir bersarang, coba <strong>Website only</strong>. Batasnya 30 layar, tinggi 16.384 piksel, dan 32 megapiksel.
          </p>
          <h2>Rekam alur interaksi</h2>
          <p>
            Gunakan HTTPS atau localhost pada Chrome desktop yang mendukung region capture. Pilih <strong>Record video</strong>, tentukan perangkat atau area situs, lalu bagikan tab simulator. Penunjuk sentuh dan mikrofon dimulai dalam keadaan mati. Periksa <Link href={localePath("id", "/privacy")}>izin mikrofon</Link> sebelum mengaktifkan audio.
          </p>
          <p>
            Hentikan rekaman untuk meninjau dan menyimpan berkas WebM. Perekaman juga berhenti otomatis saat Anda berpindah tab, setelah lima menit, atau saat ukuran mencapai sekitar 200 MB.
          </p>
          <h2>Jika pratinjau tidak terbuka</h2>
          <p>
            Halaman internal Chrome dibatasi oleh browser. Suatu situs juga bisa memblokir penyematan frame atau mengalihkan ke domain berbeda. Buka alamat tujuannya secara langsung lalu coba lagi. Jika situs menolak frame, gunakan tab aslinya.
          </p>
        </Article>
      </PageShell>
    );
  }

  return (
    <PageShell locale="en">
      <Article locale="en" path="/docs" title="Using Saku">
        <p>Open a website in desktop Chrome, then click the pocket icon in the toolbar. Saku opens a fresh copy of the current URL inside a device frame.</p>
        <InstallLink locale="en" />
        <h2>Choose a screen</h2>
        <p>Open <strong>Device library</strong> to search 40 phone and tablet presets by model, brand or dimensions. To test a specific breakpoint, enter a width and height in <strong>Viewport settings</strong> and choose <strong>Apply</strong>. Each value must be a whole number from 1 to 16,384.</p>
        <p>Try a width of 375 CSS pixels, then 390. Check whether a long label still fits. Rotate the device to see how your layout handles a shorter viewport.</p>
        <h2>Read the viewport</h2>
        <p>On the iPhone 17 Pro preset, the screen measures 402 × 874 CSS pixels. The simulated browser leaves 402 × 714 for the page. Turn off <strong>Show system bars</strong> to use the full height.</p>
        <p><strong>Show frame</strong> toggles the enclosure. Zoom and <strong>Fit to window</strong> change the visual scale while keeping the same CSS dimensions. Saku uses desktop Chrome’s engine, input and pixel density. Test touch gestures and browser-specific behavior on real hardware.</p>
        <h2>Refresh or exit</h2>
        <p>Reload the preview after editing your site. To change sites, use Chrome’s address bar. To return to the original page, close any panels and press <kbd>Esc</kbd> or choose <strong>Exit simulator</strong>. Download any captures first.</p>
        <h2>Save a screenshot</h2>
        <p>Fit the device in the window and choose <strong>Screenshot</strong>. Include the frame, capture the visible website, add a backdrop or capture the full page. Review the result, then download a PNG, WebP or JPEG, or copy a PNG.</p>
        <p>Full page capture scrolls the document and restores your position. Fixed elements may repeat. For nested scrolling areas, try <strong>Website only</strong>. Limits are 30 screens, 16,384 pixels in height and 32 megapixels.</p>
        <h2>Record a walkthrough</h2>
        <p>Use HTTPS or localhost in desktop Chrome with region capture support. Choose <strong>Record video</strong>, select the device or website and share the simulator tab. The touch pointer and microphone start off. Check <Link href="/privacy">microphone permissions</Link> before enabling audio.</p>
        <p>Stop to review and save a WebM. Recording also stops when you leave the tab, after five minutes or at about 200 MB.</p>
        <h2>If a preview won’t open</h2>
        <p>Internal Chrome pages are restricted. A site may also block embedding or redirect to a different origin. Open the destination directly and try again. If the site disallows framing, use the original tab.</p>
      </Article>
    </PageShell>
  );
}
