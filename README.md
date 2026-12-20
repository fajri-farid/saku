<div align="center">
  <h1>
    <a href="https://github.com/fajri-farid/saku">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/lockup-dark.svg">
        <source media="(prefers-color-scheme: light)" srcset="docs/images/lockup-light.svg">
        <img src="docs/images/lockup-light.svg" alt="saku." width="210" height="60">
      </picture>
    </a>
  </h1>

  <p>
    <strong><a href="https://chromewebstore.google.com/detail/jpffcdeaoopjijpmopimmdapbebjdpii" target="_blank" rel="noopener noreferrer">Add to Chrome</a></strong>
  </p>

  <p>
    <strong>Every device in your pocket.</strong><br>
    Preview localhost and live websites at phone and tablet sizes in your current Chrome tab.<br>
    Free, open-source, and local-first.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Version-0.3.0-244533" alt="Version 0.3.0">
    <img src="https://img.shields.io/badge/Chrome-Extension-182A25?logo=googlechrome&logoColor=C5F3AA" alt="Chrome Extension">
    <a href="CHANGELOG.md">What’s new in v0.3.0 · 43 device presets</a>
    <img src="https://img.shields.io/badge/Privacy-Local--first-182A25" alt="Local-first privacy">
  </p>

  <p>
    <a href="#why-saku">Why Saku</a> ·
    <a href="#features">Features</a> ·
    <a href="#install">Install</a> ·
    <a href="#privacy-and-what-to-expect">Privacy</a> ·
    <a href="#inside-this-repo">Repo</a> ·
    <a href="apps/extension/README.md">Extension guide</a> ·
    <a href="apps/web/README.md">Website</a>
  </p>
</div>

<p align="center">
  <img src="docs/images/saku-demo.webp" alt="Saku running inside desktop Chrome switching devices, rotating to landscape, applying custom CSS pixels, and opening local capture controls" width="768" height="480">
</p>

<p align="center">
  <sub>Full video (20s): <a href="apps/web/public/saku-demo.mp4">MP4</a> · <a href="apps/web/public/saku-demo.webm">WebM</a></sub>
</p>

## Why Saku

**Saku** (Indonesian for *pocket*) is a free, open-source Chrome extension for checking how your website looks on phones and tablets without breaking your flow.

[Saku v0.3.0](CHANGELOG.md) adds iPhone 11, iPhone 13 mini, and Pixel 8a, with scroll-driven browser bars that match each device.

The [v0.5.0 development build](apps/extension/README.md#check-a-responsive-layout-in-v050-unreleased) adds foldable, laptop, monitor, TV and watch previews. Enter a custom size or star devices for quick access.

In the [v0.4.0 development build](apps/extension/README.md#install-locally), open **Viewport settings** to check forms with a simulated keyboard, highlight safe areas and compare the space above browser controls. [Try a mobile checkout](apps/extension/README.md#check-a-mobile-form).

## Features

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="apps/web/public/feature-library.png" alt="Saku Device library showing 40 phone and tablet presets" width="416" height="260"><br>
      <strong>Device library.</strong> Search and filter 37 phones and 6 tablets across Apple, Samsung, Google, Xiaomi, and vivo with no account required.
    </td>
    <td width="50%" valign="top">
      <img src="apps/web/public/feature-viewport.png" alt="Saku custom 360 by 740 CSS viewport controls" width="416" height="260"><br>
      <strong>Custom sizes and independent zoom.</strong> Enter any width or height in CSS pixels, then zoom or click <strong>Fit</strong> without changing your page layout.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="apps/web/public/feature-viewport-tablet.png" alt="Saku tablet portrait preview on iPad mini" width="416" height="260"><br>
      <strong>Browser bars.</strong> The toolbar follows your device selection. Scroll down to shrink or hide the address bar and back up to show it again.
    </td>
    <td width="50%" valign="top">
      <img src="apps/web/public/feature-viewport-landscape.png" alt="Saku landscape rotation preview on iPad mini" width="416" height="260"><br>
      <strong>One-click rotation.</strong> Flip between portrait and landscape anytime while your original desktop page and unfinished forms stay safe behind it.
    </td>
  </tr>
</table>

<p align="center">
  <img src="apps/web/public/feature-capture.png" alt="Saku Screenshot and Record video panels" width="768" height="480">
</p>

Save screenshots (**Device**, **Website only**, **Full page**, or **Backdrop**) as PNG, WebP, or JPEG, or copy directly to your clipboard. You can also record local **WebM** clips with an optional touch pointer, countdown, or transparent device background. Everything stays on your machine. See [apps/extension/README.md](apps/extension/README.md) for capture limits and full control details.

<details>
<summary>All 43 device presets in v0.4.0 (37 phones, 6 tablets)</summary>

<br>

Full portrait CSS dimensions from [apps/extension/lib/devices.ts](apps/extension/lib/devices.ts).

| Brand | Presets (portrait CSS px) |
| --- | --- |
| Apple Phones (18) | iPhone 18 Pro Max (`440×956`), iPhone 18 Pro (`402×874`), iPhone 17 Pro Max (`440×956`), iPhone 17 Pro (`402×874`, default), iPhone 17 (`402×874`), iPhone Air (`420×912`), iPhone 16 Pro Max (`440×956`), iPhone 16 Pro (`402×874`), iPhone 15 (`393×852`), iPhone 14 Pro (`393×852`), iPhone 13 (`390×844`), iPhone 13 mini (`375×812`), iPhone 12 mini (`375×812`), iPhone 11 (`414×896`), iPhone XR (`414×896`), iPhone X (`375×812`), iPhone SE 3rd gen (`375×667`), iPhone 8 (`375×667`) |
| Samsung Phones (9) | Galaxy S26 Ultra (`412×891`), Galaxy S26 (`360×780`), Galaxy S25 Ultra (`420×915`), Galaxy S24 Ultra (`384×832`), Galaxy A57 5G (`384×832`), Galaxy A55 5G (`411×891`), Galaxy A37 5G (`384×832`), Galaxy A15 (`411×891`), Galaxy A12 (`360×800`) |
| Google Phones (7) | Pixel 11 Pro XL (`448×997`), Pixel 11 (`411×923`), Pixel 10a (`411×923`), Pixel 9 Pro XL (`448×997`), Pixel 8 Pro (`448×997`), Pixel 8a (`412×915`), Pixel 7 (`412×915`) |
| Xiaomi & vivo (3) | Redmi 13C (`360×800`), Redmi Note 9 Pro (`393×873`), vivo Y19s (`360×804`) |
| Tablets (6) | iPad mini 6th gen (`744×1133`), iPad 10th gen (`820×1180`), iPad Air 11" M2 (`820×1180`), iPad Pro 13" M4 (`1032×1376`), Galaxy Tab S9 (`800×1280`), Galaxy Tab S9 Ultra (`924×1480`) |

</details>

## Install

<a href="https://chromewebstore.google.com/detail/jpffcdeaoopjijpmopimmdapbebjdpii" target="_blank" rel="noopener noreferrer">Add Saku to Chrome</a> from the Chrome Web Store, then pin it in the Extensions menu.

### Install locally

To build from source, you’ll need desktop Chrome, Git, Node.js 24, and pnpm 12.10.1.

```sh
git clone https://github.com/fajri-farid/saku.git
cd saku
pnpm install --frozen-lockfile
pnpm build:extension
```

1. Open `chrome://extensions`, turn on **Developer mode**, and click **Load unpacked**.
2. Select `apps/extension/.output/chrome-mv3` and pin **Saku**.
3. Open any website or `localhost` server and click the pocket icon (`Esc` returns to your original tab).

## Privacy and what to expect

Saku runs completely locally in your browser. There are no accounts, no analytics, and no cloud uploads.

| Permission | Why Saku asks for it |
| --- | --- |
| `activeTab` | Temporary access to the tab you open Saku on |
| `scripting` | Opens the simulator workspace on your current tab when you click the icon |
| `storage` | Remembers your last device, custom size, zoom, and frame and browser settings locally (never stores browsing history) |

- Saku previews your site inside desktop Chrome, so device frames and browser bars are visual guides rather than real iOS or Android hardware.
- When a site blocks embedded previews, Saku fits the active page directly inside the device frame and restores it on exit. Chrome restricts extensions on internal `chrome://` pages.
- The preview shares your active tab's login session, and the optional microphone for video recording always starts off.

For full technical compatibility, capture limits, and keyboard behavior, see [apps/extension/README.md](apps/extension/README.md).

## Inside this repo

The Chrome extension and website live in the same repository but run independently:

| Folder | What it is | Quick start | Guide |
| --- | --- | --- | --- |
| [`apps/extension`](apps/extension) | The Chrome extension | `pnpm dev:extension` | [Extension guide](apps/extension/README.md) |
| [`apps/web`](apps/web) | The bilingual Saku website | `pnpm dev:web` | [Website guide](apps/web/README.md) |

Contributions and bug reports are welcome. Please open an [issue](https://github.com/fajri-farid/saku/issues) (without private URLs or session data) and follow [commitlint.config.mjs](commitlint.config.mjs) when opening a pull request.

## License

Saku is licensed under the [MIT License](LICENSE).

## Maintainer

Built by [Fajri Farid](https://fajrifarid.com) · [Issues](https://github.com/fajri-farid/saku/issues) · [LinkedIn](https://www.linkedin.com/in/muhfajrifarid/) · [Instagram](https://www.instagram.com/fajri_farid/) · [TikTok](https://www.tiktok.com/@fajri_farid) · [Email](mailto:hi@fajrifarid.com)
