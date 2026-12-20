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
            Buka <strong>Device library</strong> untuk mencari preset ponsel dan tablet berdasarkan model, merek, atau dimensi. Untuk menguji breakpoint tertentu, masukkan lebar dan tinggi di <strong>Viewport settings</strong> lalu pilih <strong>Apply</strong>. Setiap nilai harus bilangan bulat antara 1 sampai 16.384.
          </p>
          <p>
            Coba lebar 375 piksel CSS, lalu 390. Periksa apakah label yang panjang masih muat. Putar perangkat untuk melihat bagaimana tata letak menyesuaikan tinggi layar yang lebih pendek.
          </p>
          <h2>Coba pustaka perangkat di <Link href="/id/changelog#v0.5.0">v0.5.0</Link> (belum dirilis)</h2>
          <p>Pilih <strong>iPhone Duo</strong>, isi kolom formulir, lalu tekan <strong>Unfold</strong>. Periksa apakah isinya tetap ada saat lebar berubah dari 382 ke 951 piksel CSS. Putar perangkat untuk mencoba lebar 669 piksel CSS. Coba <strong>Display scale</strong> di laptop atau monitor untuk mengubah ukuran CSS. Zoom hanya mengubah tampilan.</p>
          <p>Di bawah pratinjau, pilih <strong>Span</strong> untuk memakai kedua sisi sekaligus atau pilih satu sisi. <strong>Two windows</strong> membuka salinan kedua situs. Saat perangkat dilipat, jendela kedua ditutup.</p>
          <p>Pilih ponsel berdasarkan merek. Tandai perangkat dengan bintang untuk menambahkannya ke <strong>Favorites</strong>. Buka <strong>Recent</strong> untuk melihat sepuluh pilihan terakhir. Semua pratinjau memakai Chrome desktop.</p>
          <h2>Membaca ukuran viewport</h2>
          <p>
            Layar iPhone 17 Pro berukuran 402 × 874 piksel CSS. Di v0.3.0, tinggi area di atas bilah Safari bertambah dari 714 menjadi 754 piksel saat bilah mengecil. Matikan <strong>Show system bars</strong> untuk memakai tinggi layar penuh.
          </p>
          <h2>Uji formulir di <Link href="/id/changelog#v0.4.0">v0.4.0</Link> (belum dirilis)</h2>
          <p>Pilih preset, aktifkan <strong>Show system bars</strong>, lalu buka <strong>Viewport settings</strong>. Di <strong>Keyboard</strong>, pilih <strong>On focus</strong>. Pilih kolom email dan ketik dengan keyboard komputer. Gunakan <strong>Always show</strong> agar keyboard tetap terlihat saat memutar perangkat.</p>
          <p>Aktifkan <strong>Show safe areas</strong> untuk melihat tepi yang mungkin menutupi tombol. <strong>Screen</strong> adalah ukuran layar, <strong>Page</strong> adalah ukuran iframe, dan <strong>Visible area</strong> memperkirakan ruang di atas bilah dan keyboard. Jika situs menolak iframe, <strong>Page container</strong> menunjukkan ukuran wadah halaman.</p>
          <p>Di ponsel Android, bandingkan <strong>Gestures</strong> dengan <strong>Three buttons</strong> di <strong>Navigation</strong>. Untuk menggeser daftar horizontal dengan mouse, aktifkan <strong>Drag to scroll</strong>. Tahan Shift untuk memilih teks.</p>
          <h2>Pengaturan browser di <Link href="/id/changelog#v0.3.0">v0.3.0</Link></h2>
          <p>
            Pilih perangkat di <strong>Device library</strong>. Saku otomatis menampilkan bilah Safari untuk iPhone dan iPad, Samsung Internet untuk Galaxy, dan Chrome untuk perangkat Android lainnya.
          </p>
          <p>Aktifkan <strong>Show system bars</strong>, lalu buka <strong>Viewport settings</strong>. Di bagian <strong>Browser bars</strong> ada dua pengaturan.</p>
          <ul>
            <li><strong>Toolbar</strong> menggunakan mode <strong>Dynamic</strong> secara default. Gulir ke bawah agar bilah mengecil atau menghilang, lalu ke atas agar muncul kembali. Pilih <strong>Expanded</strong> agar bilah selalu terbuka atau <strong>Minimized</strong> agar tetap ringkas.</li>
            <li><strong>Bar theme</strong> mengatur warna bilah. <strong>Match page</strong> mengikuti warna latar di tepi halaman. Pilih <strong>Light</strong> untuk tampilan terang atau <strong>Dark</strong> untuk tampilan gelap.</li>
          </ul>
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
        <p>Open <strong>Device library</strong> to search phone and tablet presets by model, brand or dimensions. To test a specific breakpoint, enter a width and height in <strong>Viewport settings</strong> and choose <strong>Apply</strong>. Each value must be a whole number from 1 to 16,384.</p>
        <p>Try a width of 375 CSS pixels, then 390. Check whether a long label still fits. Rotate the device to see how your layout handles a shorter viewport.</p>
        <h2>Try the device library in <Link href="/changelog#v0.5.0">v0.5.0</Link> (unreleased)</h2>
        <p>Select <strong>iPhone Duo</strong>, fill in a form and click <strong>Unfold</strong>. Check that your input survives the change from 382 to 951 CSS pixels wide. Rotate to test a width of 669 CSS pixels. On a laptop or monitor, <strong>Display scale</strong> changes the CSS size. Zoom only changes the preview size.</p>
        <p>Below the preview, choose <strong>Span</strong> to stretch one page across the fold or select one side. <strong>Two windows</strong> opens another copy of the site. Folding closes the second window.</p>
        <p>Browse phones by brand. Star devices to add them to <strong>Favorites</strong>. Open <strong>Recent</strong> to revisit your last ten selections. All previews use desktop Chrome.</p>
        <h2>Read the viewport</h2>
        <p>The iPhone 17 Pro screen measures 402 × 874 CSS pixels. In v0.3.0, the area above the Safari toolbar grows from 714 to 754 pixels as it shrinks. Turn off <strong>Show system bars</strong> to use the full height.</p>
        <h2>Test a form in <Link href="/changelog#v0.4.0">v0.4.0</Link> (unreleased)</h2>
        <p>Pick a preset, enable <strong>Show system bars</strong> and open <strong>Viewport settings</strong>. Set <strong>Keyboard</strong> to <strong>On focus</strong>. Focus an email field and type with your computer keyboard. Choose <strong>Always show</strong> to keep the keyboard visible while rotating.</p>
        <p>Enable <strong>Show safe areas</strong> to highlight edges that might cover a button. <strong>Screen</strong> shows the preset size, <strong>Page</strong> measures the iframe and <strong>Visible area</strong> estimates the space above the bars and keyboard. When a site blocks embedding, <strong>Page container</strong> measures the fitted page container.</p>
        <p>On Android phones, compare <strong>Gestures</strong> and <strong>Three buttons</strong> under <strong>Navigation</strong>. Enable <strong>Drag to scroll</strong> to pan a horizontal list with your mouse. Hold Shift to select text.</p>
        <h2>Browser settings in <Link href="/changelog#v0.3.0">v0.3.0</Link></h2>
        <p>The device you choose in <strong>Device library</strong> determines the toolbar. iPhones and iPads use the Safari layout, Galaxy devices use Samsung Internet, and other Android devices use Chrome.</p>
        <p>Turn on <strong>Show system bars</strong>, then open <strong>Viewport settings</strong> to see both options under <strong>Browser bars</strong>.</p>
        <ul>
          <li><strong>Toolbar</strong> defaults to <strong>Dynamic</strong>. Scroll down to shrink or hide the address bar and up to bring it back. To keep it in one position, choose <strong>Expanded</strong> or <strong>Minimized</strong>.</li>
          <li><strong>Bar theme</strong> controls the bars’ colors. <strong>Match page</strong> uses the background colors at the edges of the page. Choose <strong>Light</strong> or <strong>Dark</strong> for a fixed theme.</li>
        </ul>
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
