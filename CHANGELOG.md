# Changelog

## [0.3.0] - 2026-12-19

The address bar now shrinks or hides as you scroll down. Scroll up to bring it back.

### Added

- The browser toolbar follows the selected device. iPhones and iPads use the Safari layout, Galaxy devices use Samsung Internet, and other Android devices use Chrome.
- Try iPhone 11, iPhone 13 mini, and Pixel 8a in **Device library**. There are now 43 phone and tablet presets.

### Changed

- In portrait on phones, the page scrolls behind Safari’s floating address bar to the bottom of the screen.
- On Pixel, Xiaomi, and vivo phones, the address bar hides when you scroll down.
- **Refresh website** is the only active button in the simulated toolbar. Clicks elsewhere on the floating Safari bar reach the page underneath.
- **Website only** and **Full page** screenshots hide the floating toolbar. Its size stays fixed during recording.

Desktop Chrome renders every preview, including the Safari layout.

## [0.2.0] - 2026-12-19

Previously, websites that block embedded previews stopped at the **Preview unavailable** screen and could not be checked inside Saku. You can now preview those pages directly inside the device frame with the same three minimal Chrome permissions.

### Fixed

- Websites that block embedded previews no longer stop at **Preview unavailable** when Saku opens on the active tab.

### Added

- When an embedded frame is blocked, Saku fits the active page directly inside the device frame, adapts readable CSS media queries and viewport units to the selected screen size, and restores the page on exit.
- Scrolling, clicks, and interactions keep working inside the device frame on previously blocked sites.

### Good to know

- When a site blocks framing and loads directly from the active tab, full-page capture is unavailable and leaving the page exits the simulator.

## [0.1.1] - 2026-12-18

Saku’s name now explains what it does, and its website links directly to the Chrome Web Store.

### Changed

- Look for **Saku - Mobile Website Simulator** in Chrome and the Chrome Web Store.
- The short description now mentions localhost and phone and tablet sizes.
- Use **Add to Chrome** on the website or follow the guide to install from source.

## [0.1.0] - 2026-12-18

Saku’s first release lets you preview websites and local projects at phone and tablet sizes without leaving your current Chrome tab. Choose from 40 device presets or enter a custom size, then save screenshots or recordings as you test.

### Added

- **Keep your place in Chrome.** Open Saku from the toolbar while the original page and unfinished forms stay open underneath. Press `Esc`, choose **Exit simulator**, or click the toolbar icon again to return.
- **Find the screen size you need.** Search 34 phone and 6 tablet presets by model, brand, or screen size. Enter a custom width and height to check a specific size.
- **Inspect the layout.** Switch between portrait and landscape, hide the device frame or browser bars, and use zoom or **Fit to window** to change the preview scale while keeping the same page layout.
- **Move around the preview.** Reload, go back or forward, or copy the current preview link from the side controls.
- **Save or copy a screenshot.** Capture the full device, the site alone, a full page up to 30 screens long, or the device on a colored background. Download PNG, WebP, or JPEG, or copy the image to your clipboard.
- **Record the preview.** Save up to five minutes of WebM video. You can show a touch pointer, add a countdown, or use a transparent background with a device recording. The microphone starts off. Recording stops if you switch tabs or reach 200 MB.
- **Pick up where you left off.** Saku remembers your last device, custom size, zoom, and frame settings in Chrome.

### Good to know

- The extension runs in desktop Chrome without an account or analytics. Screenshots and recordings stay on your computer.
- Use Saku to check responsive layout in Chrome. For iOS or Android behavior, test on the device itself.
- Some sites block previews. Chrome also blocks extensions on built-in pages such as Settings.

[0.3.0]: https://github.com/fajri-farid/saku/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/fajri-farid/saku/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/fajri-farid/saku/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/fajri-farid/saku/releases/tag/v0.1.0
