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
| **Device library** | Search 115 profiles by name, brand or CSS dimensions. Filter by type, sort by width, or open Favorites, Recent or Custom. |
| **Viewport settings** | Inspect active CSS dimensions and enter whole custom sizes from `1` through `16,384` (press `Enter` or **Apply**). |
| **Zoom and Fit** | Scale visually from `10%` to `300%` or fit to window without changing the page's CSS viewport. |
| **Browser toolbar** | **Refresh website** reloads the preview. The address, tabs, and navigation icons are decorative. Use Chrome’s address bar to switch sites. |
| **About Saku** | Click the pocket icon at the bottom of the control bar for the installed version, source links, and contact details. |

### Check a responsive layout in v0.5.0 (unreleased)

1. Choose **iPhone Duo**, fill in a form, then select **Span** below the preview. The default Safari viewport changes from 382 × 580 to 951 × 585 CSS pixels. Rotate for 669 × 867. Scroll or set **Toolbar** to **Minimized** for the larger viewport. Use **Left** or **Right** for a single pane, or **Two windows** for a second copy of the site. Each side-by-side window uses 385 × 571 or 385 × 609 CSS pixels. Stacked panes on this model are layout estimates. **Cover** returns to the outer display.

   Other foldable phones use Chrome DevTools display sizes. Simulated bars reserve space in **Span**. Single panes and two windows hide the bars. **Surface Duo** has a 34 CSS pixel hinge gap and a **Single screen** mode. Both windows share cookies and site storage. Folding or changing modes closes the second window. Device exports include both windows. Website exports use the primary page. The optional fold guide is visual. CSS viewport segments and native posture events depend on the host browser.
2. Choose **Full HD** under Monitor. Set **Display scale** to 125% for a 1536 × 864 viewport. Enable **Desktop bars** to reserve estimated window space. **Zoom** and **Fit to window** preserve CSS dimensions.
3. On a tablet, try a half-width **Tablet pane**. To compare adjacent breakpoints, enter 767 in **Viewport width** under **Viewport settings**, choose **Apply**, then repeat with 768.
4. Test a TV layout with the 5% overscan guide. Use **Test remote keys** to send synthetic events to the focused element. Check a circular layout on **Round watch S** and scroll using **Crown scroll**. These controls require an accessible preview document.
5. Browse phones by brand or use **Other phones** for smaller groups. Star devices for **Favorites** or open **Recent** to revisit your last ten selections. For laptops, monitors, TVs and watches, turn off **Realistic frame** in **Viewport settings** to keep just the bezel.

The catalog includes 62 phones, 13 tablets, 6 foldables, 14 laptops, 10 monitors, 4 TVs and 6 watches. Generic entries are CSS test sizes. MacBook and Apple Watch profiles use logical display sizes. Verify **Page** in settings for the live dimensions. System bars, frame details and clipping are approximations. Rendering, input, device pixel ratio and user agent come from desktop Chrome.

Reference data includes [WebKit](https://webkit.org/blog/18486/webkit-features-for-safari-27-1/), [Chrome DevTools](https://github.com/ChromeDevTools/devtools-frontend/blob/main/front_end/models/emulation/EmulatedDevices.ts), [Mac display sizes](https://doesitfit.lol/blog/macbook-screen-resolution-css-pixels) and [watch sizes](https://www.ios-resolution.com/). Mobile profiles list their sources in [devices.ts](lib/devices.ts).

### Browser bars

Select a device in **Device library**, turn on **Show system bars**, then open **Viewport settings** → **Browser bars**.

The device determines the toolbar. iPhones and iPads use the Safari layout, Galaxy devices use Samsung Internet, and other Android devices use Chrome.

| Setting | What it changes |
| --- | --- |
| **Toolbar** | With **Dynamic**, scroll down to shrink or hide the address bar and up to bring it back. **Expanded** and **Minimized** keep the toolbar in the selected state. |
| **Bar theme** | **Match page** uses the background colors at the top and bottom of the page. For photos and gradients, Saku uses the underlying color. Choose **Light** or **Dark** for a fixed theme. |

On phones in portrait, the page scrolls behind Safari’s floating address bar. Clicking a decorative icon can activate the website underneath it. Scroll up to bring back **Refresh website**.

## Check a mobile form

Saku automatically chooses a keyboard profile for full-screen iPhones, iPhones with a Home button, iPads, Pixel phones, Galaxy phones, Galaxy tablets or other Android phones. The estimated height accounts for orientation, number rows and navigation controls.

1. Select a preset and enable **Show system bars**. Open **Viewport settings** and set **Keyboard** to **On focus**.
2. Focus an email field, then a numeric field. Type with your physical keyboard. Choose **Always show** to keep the simulated keyboard open while inspecting or capturing the device.
3. Enable **Show safe areas** and rotate. Check whether a fixed checkout button or chat composer falls under the shaded edges. On Android phones, compare **Gestures** and **Three buttons** under **Navigation**.
4. Compare **Screen** (preset size), **Page** (iframe dimensions) and **Visible area** (estimated space above the controls). For sites that block embedding, **Page container** measures the fitted body. All sizes are in CSS pixels.

**Drag to scroll** pans scrollable content with the mouse. Start on a non-interactive area and hold Shift to select text. Click the iPhone clock to return to the top. These options last for the current session.

The keyboard covers part of the preview without resizing the iframe or sending keystrokes. Field detection uses control type and input mode. Nested frames and closed shadow roots may need **Always show**. Guides do not change CSS safe area values. Check native keyboard resizing and touch gestures on a physical device.

## Capture and video

Safe area guides stay out of exports. **Website only** and **Full page** also hide the simulated keyboard.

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

If the initial embedded page is blocked, Saku fits the active page directly inside the device frame, temporarily adapts readable CSS media queries and common viewport units, and restores those styles on exit. Clicks, edits, and navigation happen directly on the active tab, and leaving the document ends the preview. Cross-origin stylesheets, fixed elements, dynamic styles, and full-page captures can behave differently on those pages. After a redirect, open the destination directly if you want to preview that page instead.

[lib/devices.ts](lib/devices.ts) lists full portrait CSS screen sizes. Turn off **Show system bars** to use the full height. **Show frame** controls the outer enclosure. [lib/hardware.ts](lib/hardware.ts) uses published chassis dimensions and estimated bezels. Cutouts, buttons and status bars are visual guides.

On [iPhone 17 Pro](https://www.effectiveviewport.com/devices/apple-iphone-17-pro/), the screen is `402 × 874`. The Safari preview displays `402 × 812` below the status bar. The area above the controls is `402 × 714` expanded and `402 × 754` minimized. Saku adapts common viewport units in readable stylesheets to [Safari’s measured sizes](https://www.webmobilefirst.com/blog/ios-safari-floating-address-bar/). JavaScript still sees the iframe’s full height. Inline styles, cross-origin stylesheets, dynamically inserted rules and fixed elements can behave differently on a real device.

Frames are illustrative, and the rendering engine, DPR, user agent, and touch input remain desktop Chrome's. Desktop scrollbars stay hidden while wheel, keyboard, and touchpad scrolling continue working. Chrome blocks extensions on internal `chrome://` pages (shown via a toolbar badge), and sites can block embedding via CSP, `X-Frame-Options`, or cross-origin redirects.

## Permissions

Declared in [wxt.config.ts](wxt.config.ts):

| Permission | Scope |
| --- | --- |
| `activeTab` | Temporary access to the tab when you click Saku |
| `scripting` | Opens the bundled simulator workspace on the active tab when clicked |
| `storage` | Saves favorites, device selection timestamps for Recent, device, custom size, rotation, frame, system bars, toolbar mode, appearance, and zoom locally (no URL history or page content) |

## Local live preview experiment

Run `pnpm build:lab` in `apps/extension`. Load `.output/chrome-mv3-lab` as an
unpacked extension in a separate Chrome profile. Only this build requests the
broad `debugger` permission. Keep it out of distribution.

When embedding fails or takes too long, select **Start live preview**. Saku opens
the original URL in a temporary background tab and attaches Chrome's debugger to
that tab. It draws repeated screenshots inside the device and forwards clicks,
vertical scrolling and basic keystrokes. The tab shares the profile's sign-in
state. Use trusted test pages and avoid sensitive input. Saku keeps the images
in memory and does not save keystrokes or upload the preview.

Changing origin or opening a JavaScript dialog ends the session. Selecting the
temporary tab hands it over to you. Exiting normally closes it. If the extension
is interrupted, close any remaining test tab manually.

The viewport supports up to 4,096 pixels per side and 4,194,304 pixels total.
Full-page capture, native touch emulation, file pickers and complex keyboard
input are outside this experiment.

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
