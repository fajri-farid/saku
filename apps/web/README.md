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
    <strong>Saku Web</strong><br>
    Bilingual landing page, walkthrough demo, installation guide, and privacy docs for Saku.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16-182A25?logo=nextdotjs&logoColor=F5F6EE" alt="Next.js 16">
    <img src="https://img.shields.io/badge/React-19-244533" alt="React 19">
    <img src="https://img.shields.io/badge/Locales-EN%20%7C%20ID-244533" alt="English and Indonesian">
  </p>

  <p>
    <a href="#routes">Routes</a> ·
    <a href="#structure">Structure</a> ·
    <a href="#development">Development</a> ·
    <a href="../extension/README.md">Extension guide</a> ·
    <a href="../../README.md">Root README</a>
  </p>
</div>

<table>
  <tr>
    <td align="center" width="33%">
      <img src="public/feature-library.png" alt="Device library preview" width="280" height="175">
    </td>
    <td align="center" width="33%">
      <img src="public/feature-viewport.png" alt="Viewport settings preview" width="280" height="175">
    </td>
    <td align="center" width="33%">
      <img src="public/feature-capture.png" alt="Capture panels preview" width="280" height="175">
    </td>
  </tr>
</table>

Standalone Next.js App Router site kept independent of [`apps/extension`](../extension/README.md), with direct install links to <a href="https://chromewebstore.google.com/detail/jpffcdeaoopjijpmopimmdapbebjdpii" target="_blank" rel="noopener noreferrer">Saku on the Chrome Web Store</a>.

## Routes

Shared views live in `src/app/views/` with typed EN/ID copy in [src/app/i18n.ts](src/app/i18n.ts).

| Page | English | Indonesian |
| --- | --- | --- |
| Home | `/` | `/id` |
| Using Saku | `/docs` | `/id/docs` |
| Install locally | `/docs/installation` | `/id/docs/installation` |
| Privacy | `/privacy` | `/id/privacy` |
| 404 | [not-found.tsx](src/app/not-found.tsx) | [not-found.tsx](src/app/not-found.tsx) |

## Structure

- [src/app/globals.css](src/app/globals.css) defines the Forest Green (`#244533`), Digital Paper (`#f5f6ee`), and Deep Forest (`#182a25`) tokens, motion styles, and local Geist Sans and Geist Mono fonts from `src/app/fonts/`.
- [src/app/hero-pocket.tsx](src/app/hero-pocket.tsx) renders the interactive layered hero pocket with pointer parallax and tap/click Kubi peek reactions.
- [src/app/demo.tsx](src/app/demo.tsx) plays `public/saku-demo.mp4` and `public/saku-demo.webm` inside a Deep Forest studio mat with synced chapter tabs and `prefers-reduced-motion` support.
- [src/app/before-graphic.tsx](src/app/before-graphic.tsx), [src/app/kubi-motion.tsx](src/app/kubi-motion.tsx), and [src/app/scroll-motion.tsx](src/app/scroll-motion.tsx) power the before/after visual, adaptive phone/tablet/landscape spotlight with pause control, and scroll entrance reveals.
- [next.config.ts](next.config.ts) enables `cacheComponents`, `partialPrefetching`, and `reactCompiler`.

## Development

Requires Node.js 24 and pnpm 12.10.1.

```sh
# From repository root
pnpm install --frozen-lockfile
pnpm dev:web
pnpm build:web

# Inside apps/web
pnpm dev
pnpm lint
pnpm build
pnpm start
```
