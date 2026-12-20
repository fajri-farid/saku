import Link from "next/link";
import { Article } from "../article";
import { localePath, type Locale } from "../i18n";
import { PageShell } from "../shell";

export function PrivacyView({ locale }: { locale: Locale }) {
  if (locale === "id") {
    return (
      <PageShell locale="id">
        <Article locale="id" path="/privacy" title="Privasi dan izin">
          <p>
            Saku bekerja secara lokal tanpa akun. Ekstensi tidak mengirim analitik dan tidak mengunggah konten halaman, tangkapan layar, atau rekaman Anda.
          </p>
          <h2>Saat Anda membuka Saku</h2>
          <p>
            Mengklik ikon toolbar memberi Saku akses sementara ke tab aktif melalui <code>activeTab</code>. Izin <code>scripting</code> memungkinkannya membuka simulator bawaan di halaman tersebut.
          </p>
          <p>
            Pratinjau memuat URL aktif beserta query dan fragmennya di dalam iframe. Situs dapat mengirim permintaan jaringan dan berbagi sesi login Anda yang sudah ada. Pengiriman formulir, pembelian, dan tindakan lain dapat memengaruhi akun Anda. Periksa informasi pribadi sebelum menyalin tautan.
          </p>
          <h2>Yang disimpan Chrome</h2>
          <p>
            Saku memakai <code>storage</code> untuk mengingat preferensi tampilan lokal seperti perangkat terpilih, dimensi, orientasi, bilah sistem, bingkai, dan skala zoom. Versi pengembangan v0.5.0 juga menyimpan favorit dan waktu terakhir setiap perangkat dipilih. Riwayat URL maupun isi halaman tidak pernah disimpan di penyimpanan ekstensi.
          </p>
          <h2>Tangkapan layar dan video</h2>
          <p>
            Untuk tangkapan layar, Chrome merekam tab yang terlihat lalu Saku memotong hasilnya secara lokal. Untuk rekaman video, bagikan tab simulator; Saku memotong video ke area pilihan sebelum menyandikannya. Periksa nama, formulir, dan notifikasi yang terlihat sebelum membagikan hasil.
          </p>
          <p>
            Media yang belum disimpan tetap berada di memori sampai Anda menutupnya atau keluar. Berkas yang diunduh maupun salinan di papan klip sepenuhnya berada dalam kendali Anda.
          </p>
          <h2>Mikrofon opsional</h2>
          <p>
            Mikrofon selalu dimulai dalam keadaan mati dan diatur ulang setelah setiap percobaan rekam. Izin diminta melalui situs web yang sedang dibuka. <strong>Memberikan izin juga dapat memberi situs web tersebut akses ke mikrofon.</strong> Aktifkan hanya pada situs tepercaya dan utamakan izin sekali pakai.
          </p>
          <p>
            Saku menghentikan jalur mikrofon begitu perekaman berakhir. Untuk mencabut izin yang terus aktif, buka pengaturan situs Chrome pada halaman tersebut lalu atur ulang atau blokir Mikrofon. Saku tidak pernah meminta akses kamera maupun audio tab.
          </p>
          <p>
            Baca <Link href={localePath("id", "/docs")}>panduan tangkapan layar</Link> untuk mengetahui batas perekaman. Jangan sertakan detail rahasia pada laporan publik.
          </p>
        </Article>
      </PageShell>
    );
  }

  return (
    <PageShell locale="en">
      <Article locale="en" path="/privacy" title="Privacy and permissions">
        <p>Saku works locally without an account. The extension sends no analytics and uploads no page content, screenshots or recordings.</p>
        <h2>When you open Saku</h2>
        <p>Clicking the toolbar icon gives Saku temporary access to the active tab through <code>activeTab</code>. The <code>scripting</code> permission lets it open the bundled simulator on that page.</p>
        <p>The preview loads the current URL, including its query and fragment, in an iframe. The site can make network requests and share your existing session. Form submissions, purchases and other actions can affect your account. Check for private information before copying a link.</p>
        <h2>What Chrome remembers</h2>
        <p>Saku uses <code>storage</code> to remember local display preferences such as the selected device, dimensions, orientation, system bars, frame and zoom. The v0.5.0 development build also stores favorites and the last selection time for each device. It keeps no URL history or page content in extension storage.</p>
        <h2>Screenshots and video</h2>
        <p>For screenshots, Chrome captures the visible tab and Saku crops the result locally. For recording, share the simulator tab. Saku crops the video to your selection before encoding. Review visible names, forms and notifications before sharing.</p>
        <p>Unsaved media stays in memory until you dismiss it or exit. Downloaded files and any copies you place on the clipboard remain under your control.</p>
        <h2>Optional microphone</h2>
        <p>The microphone starts off and resets after each recording attempt. Permission is requested through the current website. <strong>Granting permission can also give that website microphone access.</strong> Only enable it on trusted sites and prefer a one-time grant.</p>
        <p>Saku stops its microphone track when recording ends. To revoke ongoing permission, open Chrome’s site settings for the website and reset or block Microphone. Saku requests neither camera access nor tab audio.</p>
        <p>Read the <Link href="/docs">capture guide</Link> for recording limits. Keep confidential details out of public issues.</p>
      </Article>
    </PageShell>
  );
}
