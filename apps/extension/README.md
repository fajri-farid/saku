<div align="center">
  <h1>
    <a href="../../README.md">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/lockup-dark.svg">
        <source media="(prefers-color-scheme: light)" srcset="../../docs/images/lockup-light.svg">
        <img src="../../docs/images/lockup-light.svg" alt="saku." width="196" height="56">
      </picture>
    </a>
  </h1>

  <p>
    <strong><a href="https://chromewebstore.google.com/detail/jpffcdeaoopjijpmopimmdapbebjdpii" target="_blank" rel="noopener noreferrer">Add to Chrome</a></strong>
  </p>

  <p>
    <strong>Saku for Chrome</strong><br>
    Same-tab responsive device simulator for desktop Chrome.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Version-0.1.1-244533" alt="Version 0.1.1">
    <img src="https://img.shields.io/badge/Manifest-V3-182A25?logo=googlechrome&logoColor=C5F3AA" alt="Manifest V3">
    <img src="https://img.shields.io/badge/Permissions-3%20minimal-244533" alt="Three minimal permissions">
  </p>

  <p>
    <a href="#install">Install</a> ·
    <a href="#controls">Controls</a> ·
    <a href="#capture-and-video">Capture</a> ·
    <a href="#compatibility">Compatibility</a> ·
    <a href="#development">Development</a> ·
    <a href="../../README.md">Root README</a>
  </p>
</div>

Saku opens your active page (keeping its full URL) inside an interactive device frame while your original page and unsaved input stay intact behind it. Because the preview shares the site's login session, form submissions and account actions can affect real data.

## Install

<a href="https://chromewebstore.google.com/detail/jpffcdeaoopjijpmopimmdapbebjdpii" target="_blank" rel="noopener noreferrer">Add Saku to Chrome</a> from the Chrome Web Store, then pin it in the Extensions menu.

### Install locally

From the repository root (independent of `apps/web`):

```sh
pnpm install --frozen-lockfile
pnpm build:extension
```

1. Open `chrome://extensions`, enable **Developer mode**, and click **Load unpacked**.
2. Select `apps/extension/.output/chrome-mv3` and pin **Saku**.
3. Open any HTTP, HTTPS, or `localhost` page and click the toolbar icon.
4. Close panels and press `Esc`, click **Exit simulator**, or click the toolbar icon to return to your tab.

## Controls

| Area | Behavior |
| --- | --- |
| **Device library** | Search 40 phone and tablet presets by model, brand, or pixel size. |
| **Viewport settings** | Inspect active CSS dimensions and enter whole custom sizes from `1` through `16,384` (press `Enter` or **Apply**). |
| **Zoom and Fit** | Scale visually from `10%` to `300%` or fit to window without changing the page's CSS viewport. |
| **Address bar & nav** | Apple phones place the address bar at the bottom; Android phones put it at the top with navigation in the three-dot menu and a home reset button. |
| **Navigation and link** | Back and Forward follow the embedded page's history when available. **Refresh website** reloads the current preview URL; **Copy link** copies it (check for private parameters first). Use Chrome's address bar to switch sites. |
| **About Saku** | Click the pocket icon at the bottom of the control bar for the installed version, source links, and contact details. |

## Capture and video

Choose **Fit** first so the entire device fits in the window. Output dimensions depend on zoom and display density, and visible personal data or notifications inside the crop will appear in exports.

| Mode | Output | Limits and notes |
| --- | --- | --- |
| **Device** | PNG, WebP, JPEG, or PNG copy | Captures the visible preview with its current frame and simulated browser bars. |
| **Website only** | PNG, WebP, JPEG, or PNG copy | Captures only the visible web area inside the frame. |
| **Backdrop** | PNG, WebP, JPEG, or PNG copy | Adds custom padding and background color around the capture. |
| **Full page** | PNG, WebP, JPEG, or PNG copy | Scrolls vertically and restores position. Up to `30` screens, `16,384` px tall, and `32` MP. Fixed elements can repeat; nested scroll areas may need **Website only**. |
| **Record video** | WebM | Requires Chrome region capture on HTTPS or `localhost`. Share the simulator tab to crop before encoding. Supports quality, optional **Show touch pointer** (off by default), countdown, and transparent background under **More settings** when the frame is visible. Stops on tab switch, at `5` minutes, or around `200 MB`. |

Media stays in memory until you download, copy, dismiss, or exit. Saku never uploads captures. **Microphone** starts off, resets after every attempt, and requests audio through the current website's context (which can also grant that website microphone access), so enable it only on trusted sites and prefer a one-time grant. Manage persistent access in Chrome site settings. Saku never requests camera access or tab audio.

## Compatibility

[lib/devices.ts](lib/devices.ts) lists full portrait CSS screen sizes. **Show system bars** reserves space for the simulated browser (for example, iPhone 17 Pro is `402 × 874` screen vs `402 × 714` web area); toggle it off to use the full height. **Show frame** controls only the outer enclosure. Expanded portrait heights for iPhone 17, 17 Pro, 17 Pro Max, Air, and Galaxy S26 follow [Effective Viewport](https://www.effectiveviewport.com/devices/). [lib/hardware.ts](lib/hardware.ts) uses published chassis dimensions with derived bezel estimates; cutouts, buttons, and status bars are visual guides.

Frames are illustrative, and the rendering engine, DPR, user agent, and touch input remain desktop Chrome's. Desktop scrollbars stay hidden while wheel, keyboard, and touchpad scrolling continue working. Chrome blocks extensions on internal `chrome://` pages (shown via a toolbar badge), and sites can block embedding via CSP, `X-Frame-Options`, or cross-origin redirects.

## Permissions

Declared in [wxt.config.ts](wxt.config.ts):

| Permission | Scope |
| --- | --- |
| `activeTab` | Temporary access to the tab when you click Saku |
| `scripting` | Opens the bundled simulator workspace on the active tab when clicked |
| `storage` | Saves device, custom size, rotation, frame, system bars, and zoom locally (no URL history or page content) |

## Development

Run `pnpm dev:extension` from the repository root, or run checks inside `apps/extension/`:

```sh
pnpm lint      # ESLint (--max-warnings 0)
pnpm compile   # tsc --noEmit
pnpm test      # Vitest unit tests
pnpm build     # Production Chrome MV3 build (.output/chrome-mv3)
pnpm zip       # Packaged zip archive
```

When verifying in Chrome, compare `innerWidth` and `innerHeight` inside the preview iframe before and after zoom, rotation, and resize, and check that exiting restores the original tab's form values and scroll position.
