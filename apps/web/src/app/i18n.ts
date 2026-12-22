export type Locale = "en" | "id";

export const locales: readonly Locale[] = ["en", "id"];

export function localePath(locale: Locale, path: string): string {
  if (path.startsWith("#")) {
    return locale === "id" ? `/id${path}` : `/${path}`;
  }
  if (path.startsWith("/#")) {
    return locale === "id" ? `/id${path.slice(1)}` : path;
  }
  if (locale === "en") {
    return path || "/";
  }
  return path === "/" ? "/id" : `/id${path}`;
}

export function stripLocale(pathname: string): string {
  if (pathname === "/id") return "/";
  if (pathname.startsWith("/id/")) return pathname.slice(3);
  return pathname || "/";
}

export function switchLocalePath(pathname: string, target: Locale): string {
  const base = stripLocale(pathname);
  const knownRoutes = new Set(["/", "/docs", "/docs/installation", "/changelog", "/privacy"]);
  if (!knownRoutes.has(base)) {
    return localePath(target, "/");
  }
  return localePath(target, base);
}

export interface DemoChapterCopy {
  id: "open" | "presets" | "custom" | "capture";
  label: string;
  description: string;
}

export interface SpotlightCopy {
  id: "library" | "viewport" | "capture";
  title: string;
  copy: string;
  spec: string;
  image: string;
  alt: string;
}

export interface LocalGuaranteeCopy {
  id: "localhost" | "private" | "storage" | "memory";
  kubi: "phone" | "blocked" | "saved" | "recording";
  title: string;
  copy: string;
}

export interface ReleaseSectionCopy {
  id: string;
  title: string;
  items: ReadonlyArray<string>;
}

export interface ReleaseNoteCopy {
  version: string;
  published?: { date: string; label: string };
  tag?: string;
  summary: string;
  demo?: {
    mp4: string;
    webm: string;
    poster: string;
    ariaLabel: string;
    alt: string;
    caption: string;
  };
  sections: ReadonlyArray<ReleaseSectionCopy>;
  notesTitle: string;
  notes: ReadonlyArray<string>;
}

export interface SiteCopy {
  meta: {
    homeTitle: string;
    imageAlt: string;
    homeDescription: string;
    docsTitle: string;
    docsDescription: string;
    installTitle: string;
    installDescription: string;
    changelogTitle: string;
    changelogDescription: string;
    privacyTitle: string;
    privacyDescription: string;
    notFoundTitle: string;
  };
  common: {
    skipToContent: string;
    homeAria: string;
    opensNewTab: string;
    languageAria: string;
    mainNavAria: string;
    footerNavAria: string;
    guidesNavAria: string;
    menu: string;
    close: string;
    navigationTitle: string;
    addToChrome: string;
    madeBy: string;
    nav: {
      demo: string;
      features: string;
      docs: string;
      faq: string;
      changelog: string;
      privacy: string;
      reportIssue: string;
      github: string;
    };
    guides: {
      installation: string;
      usingSaku: string;
      privacy: string;
    };
  };
  home: {
    heroLine1: string;
    heroLine2Prefix: string;
    heroAccentWord: string;
    heroLead: string;
    heroPeekAria: string;
    watchDemo: string;
    freeNote: string;
    demo: {
      heading: string;
      lead: string;
      videoAria: string;
      posterAlt: string;
      playLabel: string;
      playAria: string;
      pauseLabel: string;
      pauseAria: string;
      replayLabel: string;
      chaptersAria: string;
      recordedNote: string;
      reducedMotionHint: string;
      fallbackMessage: string;
      chapters: ReadonlyArray<DemoChapterCopy>;
    };
    compare: {
      heading: string;
      lead: string;
      beforeTag: string;
      beforeTitle: string;
      beforePoints: ReadonlyArray<string>;
      afterTag: string;
      afterTitle: string;
      afterAlt: string;
      afterPoints: ReadonlyArray<string>;
    };
    showcase: {
      heading: string;
      lead: string;
      adaptive: {
        groupAria: string;
        phone: string;
        tablet: string;
        landscape: string;
        pauseCycle: string;
        playCycle: string;
        tabletAlt: string;
        landscapeAlt: string;
      };
      spotlights: ReadonlyArray<SpotlightCopy>;
    };
    architecture: {
      heading: string;
      lead: string;
      permissionsLabel: string;
      privacyLink: string;
      items: ReadonlyArray<LocalGuaranteeCopy>;
    };
    faq: {
      heading: string;
      lead: string;
      privacyLink: string;
      items: ReadonlyArray<{ question: string; answer: string }>;
    };
    closing: {
      heading: string;
      leadPrefix: string;
      linkLabel: string;
    };
  };
  changelog: {
    heading: string;
    tryHeading: string;
    tryDescription: string;
    readDocs: string;
    releases: ReadonlyArray<ReleaseNoteCopy>;
  };
  commands: {
    terminalLabel: string;
    regionAria: string;
    copy: string;
    copied: string;
    copyAria: string;
    copiedAria: string;
    manualFallback: string;
  };
  notFound: {
    heading: string;
    copy: string;
    backHome: string;
    readDocs: string;
    hintPrefix: string;
    hintInstall: string;
    hintOr: string;
    hintReport: string;
  };
}

export const copy: Record<Locale, SiteCopy> = {
  en: {
    meta: {
      imageAlt: "Saku previews the same site across phones, foldables, tablets, laptops, TVs, and watches. Test 115 screen sizes in Chrome.",
      homeTitle: "Saku · Responsive device simulator for Chrome",
      homeDescription:
        "Preview localhost and live websites across 115 phone, foldable, tablet, laptop, TV, and watch sizes inside desktop Chrome. Free, open-source, and local-first.",
      docsTitle: "How to test responsive layouts with Saku",
      docsDescription:
        "Test breakpoints, change device sizes and take local screenshots and recordings in Saku.",
      installTitle: "Install Saku in Chrome",
      installDescription:
        "Install Saku from the Chrome Web Store or build it from source in desktop Chrome.",
      changelogTitle: "Changelog · Saku",
      changelogDescription: "See what’s new in Saku, the responsive preview extension for desktop Chrome.",
      privacyTitle: "Privacy and Chrome permissions · Saku",
      privacyDescription:
        "Understand how Saku uses Chrome permissions, local preferences, tab capture and optional microphone access.",
      notFoundTitle: "Page not found · Saku",
    },
    common: {
      skipToContent: "Skip to content",
      homeAria: "Saku home",
      opensNewTab: " (opens in a new tab)",
      languageAria: "Language",
      mainNavAria: "Main",
      footerNavAria: "Footer",
      guidesNavAria: "Guides",
      menu: "Menu",
      close: "Close",
      navigationTitle: "Navigation",
      addToChrome: "Add to Chrome",
      madeBy: "Made by",
      nav: {
        demo: "Demo",
        features: "Features",
        docs: "Docs",
        faq: "FAQ",
        changelog: "Changelog",
        privacy: "Privacy",
        reportIssue: "Report an issue",
        github: "GitHub",
      },
      guides: {
        installation: "Installation",
        usingSaku: "Using Saku",
        privacy: "Privacy",
      },
    },
    home: {
      heroLine1: "Every device",
      heroLine2Prefix: "in your ",
      heroAccentWord: "pocket",
      heroLead:
        "Preview localhost and live websites across 40 phone and tablet sizes inside the Chrome tab you already have open.",
      heroPeekAria: "Tap to make Kubi peek out of the pocket",
      watchDemo: "Watch the walkthrough",
      freeNote:
        "Free, open-source, and local-first. All 40 presets work without an account or paywall.",
      demo: {
        heading: "See Saku inside a Chrome tab",
        lead: "Click the pocket icon on any website or localhost server to test phone and tablet sizes, rotate, enter custom CSS pixels, and save captures locally.",
        videoAria:
          "Walkthrough of Saku v0.1.0 opening on a live page in desktop Chrome, switching from iPhone 17 Pro to iPad mini, rotating to landscape, applying a custom 360 by 740 CSS pixel viewport, and opening local screenshot and video capture controls.",
        posterAlt:
          "Saku simulator open inside Chrome showing a trail guide inside an iPhone 17 Pro frame with vertical controls on the right.",
        playLabel: "Play",
        playAria: "Play walkthrough",
        pauseLabel: "Pause",
        pauseAria: "Pause walkthrough",
        replayLabel: "Replay from start",
        chaptersAria: "Walkthrough steps",
        recordedNote: "Captured from Saku v0.1.0 in desktop Chrome.",
        reducedMotionHint:
          "Paused for reduced motion. Select Play or pick any tab to inspect a frame.",
        fallbackMessage:
          "Video playback is unavailable in this browser. Read the steps above or open the usage docs.",
        chapters: [
          {
            id: "open",
            label: "Open in tab",
            description:
              "Open a live, scrollable preview while your original page and forms stay intact behind it.",
          },
          {
            id: "presets",
            label: "40 presets",
            description:
              "Filter phones and tablets by model, brand, or pixel size and watch layouts reflow live.",
          },
          {
            id: "custom",
            label: "Custom viewport",
            description:
              "Rotate to landscape or enter exact CSS pixels while display zoom stays separate from layout.",
          },
          {
            id: "capture",
            label: "Local capture",
            description:
              "Save framed screenshots, full-page captures, or local WebM clips without leaving your browser.",
          },
        ],
      },
      compare: {
        heading: "Catch mobile layout bugs without breaking your flow",
        lead: "Resizing desktop Chrome stops around 500 px, and DevTools splits your tab when you just want a quick visual check. Saku gives you a clean, free workspace right over your page, with no presets locked behind Pro.",
        beforeTag: "Without Saku",
        beforeTitle: "Squeezed previews and locked devices",
        beforePoints: [
          "DevTools splits your tab in half just to preview a phone width",
          "Some extensions lock common phones and tablets behind a Pro plan",
          "Sharing a clean bug screenshot means cropping browser bars by hand",
        ],
        afterTag: "With Saku",
        afterTitle: "Clean mobile canvas, every preset open",
        afterAlt:
          "Saku simulator showing the Ridgeline website centered inside an iPhone 17 Pro frame with vertical simulator controls on the right.",
        afterPoints: [
          "Centered device frame with room to test, while your desktop tab stays intact",
          "All 40 phone and tablet presets free, open-source, and local",
          "One-click PNG, WebP, or WebM captures saved straight to your machine",
        ],
      },
      showcase: {
        heading: "Every screen deserves great engineering.",
        lead: "Saku (Indonesian for pocket) keeps 40 device presets, exact CSS sizing, and local capture one click away, free and open-source.",
        adaptive: {
          groupAria: "Switch preview between phone, tablet, and landscape viewports",
          phone: "Phone",
          tablet: "Tablet",
          landscape: "Landscape",
          pauseCycle: "Pause device preview cycle",
          playCycle: "Play device preview cycle",
          tabletAlt:
            "Saku simulator showing the Ridgeline website inside an iPad mini portrait frame at 744 by 1133 CSS pixels.",
          landscapeAlt:
            "Saku simulator showing the Ridgeline website rotated to landscape inside an iPad mini frame at 1133 by 744 CSS pixels with a two-column metrics grid.",
        },
        spotlights: [
          {
            id: "library",
            title: "40 presets, zero paywalls",
            copy: "Filter phones and tablets by model, brand, or pixel size without creating an account.",
            spec: "Apple · Samsung · Google Pixel · Xiaomi · vivo · iPad · Galaxy Tab",
            image: "/feature-library.png",
            alt: "Saku Device library open beside an iPhone 17 Pro preview, showing 40 searchable phone and tablet presets.",
          },
          {
            id: "viewport",
            title: "Custom CSS pixels and live rotation",
            copy: "Type any width or height from 1 to 16,384 px, rotate to landscape, toggle frames or system bars, and zoom independently.",
            spec: "1 to 16,384 CSS px · Portrait & landscape · Frame & bar toggles",
            image: "/feature-viewport.png",
            alt: "Saku Viewport settings panel open beside a custom 360 by 740 CSS pixel preview.",
          },
          {
            id: "capture",
            title: "Local screenshots and WebM video",
            copy: "Export framed devices, visible crops, full pages up to 30 screens, or colored backdrops, plus local WebM clips with optional touch pointer.",
            spec: "PNG · WebP · JPEG · WebM · Zero uploads",
            image: "/feature-capture.png",
            alt: "Saku Screenshot and Record video panels showing Device, Website only, Full page, Backdrop, quality, touch pointer, and microphone options.",
          },
        ],
      },
      architecture: {
        heading: "Everything stays in your browser.",
        lead: "Saku runs locally in desktop Chrome with three minimal permissions and zero external servers.",
        permissionsLabel: "Chrome manifest permissions",
        privacyLink: "Inspect privacy and permissions",
        items: [
          {
            id: "localhost",
            kubi: "phone",
            title: "Localhost and live tabs",
            copy: "Test Next.js, Vite, and local dev servers with hot reload alongside regular HTTP(S) pages.",
          },
          {
            id: "private",
            kubi: "blocked",
            title: "Zero accounts, analytics, or uploads",
            copy: "No sign-in, no telemetry, and no page content ever leaves your browser.",
          },
          {
            id: "storage",
            kubi: "saved",
            title: "Preferences saved locally in Chrome",
            copy: "Active device, custom dimensions, zoom, and frame visibility persist locally without storing URL history.",
          },
          {
            id: "memory",
            kubi: "recording",
            title: "Captures stay in memory until export",
            copy: "Screenshots and WebM recordings remain in browser memory until you download, copy, or exit Saku.",
          },
        ],
      },
      faq: {
        heading: "Before you install",
        lead: "Honest answers on localhost support, emulation boundaries, and local captures.",
        privacyLink: "Privacy and permissions",
        items: [
          {
            question: "Can I use Saku on localhost?",
            answer:
              "Yes. Open your Next.js, Vite, or any local dev server in desktop Chrome and click Saku. Hot reload keeps working as long as the page allows framing.",
          },
          {
            question: "Does Saku emulate mobile Safari or Android OS?",
            answer:
              "No. Saku renders your site inside desktop Chrome at the chosen CSS viewport. Device frames and browser bars are visual guides, and Saku complements Chrome DevTools rather than replacing real hardware testing.",
          },
          {
            question: "Why won’t some websites open in the preview?",
            answer:
              "Websites can send headers that block iframe embedding, Chrome restricts extensions on internal chrome:// pages, and redirects to another origin can interrupt a preview. Open the destination URL directly or test in the regular tab.",
          },
          {
            question: "Where do screenshots and recordings go?",
            answer:
              "Nowhere unless you save them. Saku keeps captures in browser memory until you download, copy, or exit. Video recording requires desktop Chrome with region capture support on HTTPS or localhost, and the microphone starts off by default.",
          },
          {
            question: "Why is Saku free, and how do I install it?",
            answer:
              "Saku is free and open source, and all device presets are available without an account. Install it from the Chrome Web Store or build it from source.",
          },
        ],
      },
      closing: {
        heading: "Test Saku on your next build.",
        leadPrefix: "Missing a device preset or spotted a layout bug?",
        linkLabel: "Open an issue on GitHub.",
      },
    },
    changelog: {
      heading: "What’s new in Saku",
      tryHeading: "Try Saku on your own site",
      tryDescription: "Preview your site with a device preset or a custom size.",
      readDocs: "Read the usage guide.",
      releases: [
        {
          version: "v0.5.0",
          published: { date: "2026-12-21", label: "December 21, 2026" },
          tag: "Latest release",
          summary: "Test the same page across 115 presets, from a watch to an ultrawide monitor.",
          demo: {
            mp4: "/saku-v050-demo.mp4",
            webm: "/saku-v050-demo.webm",
            poster: "/v050-demo-poster.png",
            ariaLabel:
              "Walkthrough of Saku v0.5.0 opening on a weather page in desktop Chrome, browsing 115 presets grouped by brand, starring a favorite, checking Favorites and Recent, testing Round watch L with Crown scroll, unfolding Galaxy Z Fold 6 through Cover, Span, Left, and Two windows without reloading, switching iPad Air 11-inch M2 to Half pane, applying Desktop bars and 150% Display scale on MacBook Pro 14-inch, checking the 5% overscan guide and remote keys on Full HD TV, and finishing on an Ultrawide QHD monitor.",
            alt: "Saku v0.5.0 previewing two side-by-side windows of the Kestrel weather page inside an unfolded Galaxy Z Fold 6 frame with foldable pane controls below.",
            caption:
              "115 presets across 7 device types: brand groups, favorites, watch crown scroll, live foldables, tablet panes, display scale, TV overscan, and ultrawide.",
          },
          sections: [
            {
              id: "library",
              title: "Keep your test devices handy",
              items: [
                "Browse phones by brand, star favorites and revisit your last ten devices.",
                "Fold and unfold six foldables without reloading the preview. Try one pane, span the fold or open two windows.",
                "Check tablet panes, desktop scaling, TV overscan and round watch faces.",
              ],
            },
          ],
          notesTitle: "Preview accuracy",
          notes: ["Desktop Chrome renders every preset. Generic presets use fixed CSS sizes. System bars and hardware details are estimates."],
        },
        {
          version: "v0.4.0",
          published: { date: "2026-12-20", label: "December 20, 2026" },
          summary: "See whether the checkout button stays visible when a shopper types a postal code.",
          demo: {
            mp4: "/saku-v040-demo.mp4",
            webm: "/saku-v040-demo.webm",
            poster: "/v040-demo-poster.png",
            ariaLabel:
              "Walkthrough of Saku v0.4.0 opening on a checkout page in desktop Chrome, showing iPhone 17 Pro switching from an email keyboard to a number pad with safe area guides, Galaxy S26 freeing form space on the number pad and comparing Gestures with Three buttons, Pixel 8a rotating to landscape with Always show and exporting a clean device screenshot without safe area guides, and iPhone 17 Pro panning horizontally and vertically with Drag to scroll before tapping the clock to scroll to the top.",
            alt: "Saku v0.4.0 previewing a checkout page inside a graphite iPhone 17 Pro frame with the iOS email keyboard, safe area guides, and Viewport settings metrics on the right.",
            caption:
              "Device keyboards, safe area guides, Android navigation, landscape rotation, clean device captures, Drag to scroll, and clock scroll-to-top across graphite frames.",
          },
          sections: [
            {
              id: "keyboard",
              title: "Test a form on a small screen",
              items: [
                "Saku picks one of seven keyboard layouts for your device. On Galaxy phones and tablets, switching to the number pad leaves more room for the form.",
                "Pick a device, enable Show system bars and open Viewport settings. Set Keyboard to On focus to match the field type. Type with your computer keyboard.",
                "Choose Always show to keep the keyboard visible while rotating or capturing the device. Website only and Full page hide it.",
              ],
            },
            {
              id: "edges",
              title: "Check the edges",
              items: [
                "Turn on Show safe areas to highlight edges that may cover content. Compare Screen, Page and Visible area as you scroll. Captures omit the guides.",
                "On Android phones, compare Gestures and Three buttons under Navigation. On iPhones, click the clock to scroll to the top.",
                "Enable Drag to scroll to pan a page or a horizontal list with the mouse. Hold Shift to select text.",
              ],
            },
          ],
          notesTitle: "About the preview",
          notes: [
            "All frames use a graphite black finish with refined edges, buttons and camera details.",
            "Keyboard and safe area sizes are estimates in desktop Chrome. The new controls reset when you exit the simulator.",
          ],
        },
        {
          version: "v0.3.0",
          published: { date: "2026-12-19", label: "December 19, 2026" },
          summary: "The address bar now shrinks as you scroll down, leaving more room for your page.",
          demo: {
            mp4: "/saku-v030-demo.mp4",
            webm: "/saku-v030-demo.webm",
            poster: "/v030-demo-poster.png",
            ariaLabel:
              "Walkthrough of Saku v0.3.0 opening from the Chrome toolbar on a desktop page, showing Safari’s floating address bar shrinking on scroll in iPhone 17 Pro, switching to Pixel 8a where Chrome hides its top bar, switching to Galaxy S26 Ultra with Samsung Internet, and adjusting Toolbar and Bar theme in Viewport settings.",
            alt: "Saku v0.3.0 previewing a trail guide inside an iPhone 17 Pro frame with Safari’s floating address bar over the page and simulator controls on the right.",
            caption:
              "Scroll-driven browser bars across Safari, Chrome, and Samsung Internet, plus Browser bars controls in Viewport settings.",
          },
          sections: [
            {
              id: "toolbar",
              title: "Browser toolbar",
              items: [
                "In the Chrome preview on Android phones, the address bar hides when you scroll down and returns when you scroll up.",
                "In the Safari preview, switch to portrait mode to see the page scroll behind the floating address bar.",
                "The toolbar follows your device selection. iPhones and iPads use the Safari layout, Galaxy devices use Samsung Internet, and other Android devices use Chrome.",
              ],
            },
            {
              id: "devices",
              title: "Three new phones",
              items: [
                "Device library now includes iPhone 11, iPhone 13 mini, and Pixel 8a, bringing the total to 43 phones and tablets.",
              ],
            },
          ],
          notesTitle: "Using the preview",
          notes: [
            "Desktop Chrome renders the page in every preview. Only Refresh works in the simulated toolbar.",
            "Clicks on the other parts of the floating Safari toolbar go through to the website.",
          ],
        },
        {
          version: "v0.2.0",
          published: { date: "2026-12-19", label: "December 19, 2026" },
          summary:
            "Previously, sites that block embedded previews stopped at the Preview unavailable screen. Saku now opens those pages directly inside the device frame with no extra permissions.",
          demo: {
            mp4: "/saku-v020-demo.mp4",
            webm: "/saku-v020-demo.webm",
            poster: "/v020-demo-poster.png",
            ariaLabel:
              "Walkthrough of Saku v0.2.0 comparing a blocked site that previously stopped at Preview unavailable with the same page now opening, scrolling, and responding inside an iPhone 17 Pro frame.",
            alt: "Saku v0.2.0 displaying a previously blocked page directly inside an iPhone 17 Pro frame with simulator controls on the right.",
            caption:
              "Before: Preview unavailable on blocked sites. After in v0.2.0: the same page opens directly inside the device frame.",
          },
          sections: [
            {
              id: "problem-solved",
              title: "What this fixes",
              items: [
                "Pages that block embedded frames no longer hit a dead end when you open Saku from the active tab.",
                "Saku adapts readable CSS media queries and viewport units to fit the selected device size, then restores your page cleanly when you exit.",
              ],
            },
            {
              id: "preview",
              title: "Stay in the frame",
              items: [
                "Scroll, click, and inspect responsive layouts on previously blocked sites without leaving the device frame.",
                "Works with the same three minimal Chrome permissions (activeTab, scripting, and storage).",
              ],
            },
          ],
          notesTitle: "Good to know",
          notes: [
            "On sites that block framing, interactions happen on the active tab and navigating away closes the simulator.",
            "Full-page screenshot is unavailable on sites loaded directly from the active tab. Use Device, Website only, or Backdrop instead.",
          ],
        },
        {
          version: "v0.1.0",
          published: { date: "2026-12-18", label: "December 18, 2026" },
          tag: "First release",
          summary:
            "Preview websites and local projects in your current Chrome tab. Choose from 40 phone and tablet presets or enter a custom size. Save screenshots and recordings as you test.",
          demo: {
            mp4: "/saku-demo.mp4",
            webm: "/saku-demo.webm",
            poster: "/demo-poster.png",
            ariaLabel:
              "Walkthrough of Saku v0.1.0 opening on a live page in desktop Chrome, switching from iPhone 17 Pro to iPad mini, rotating to landscape, applying a custom 360 by 740 CSS pixel viewport, and opening local screenshot and video capture controls.",
            alt: "A website in a phone frame, with Saku’s preview controls on the right.",
            caption: "Saku’s preview and capture controls in desktop Chrome.",
          },
          sections: [
            {
              id: "preview",
              title: "Keep your place in Chrome",
              items: [
                "Open Saku from the Chrome toolbar. Your original page stays open underneath, along with anything you’ve typed into a form.",
                "Reload the preview, go back or forward, or copy the preview link from the side controls.",
                "Press Esc or choose Exit simulator to return to the original page.",
              ],
            },
            {
              id: "devices",
              title: "Test different screen sizes",
              items: [
                "Search 34 phone and 6 tablet presets by model, brand, or screen size. You can also enter a custom width and height.",
                "Switch between portrait and landscape. Zoom in for a closer look or use Fit to window to see the whole device. Zoom keeps the page layout the same.",
                "Hide the device frame or browser bars to focus on the page.",
              ],
            },
            {
              id: "capture",
              title: "Save what you see",
              items: [
                "Save or copy a screenshot of the device, the site alone, or the full page. Full-page screenshots cover up to 30 screens.",
                "Record up to five minutes of video. You can show a touch pointer or add a countdown. The microphone starts off.",
              ],
            },
          ],
          notesTitle: "Good to know",
          notes: [
            "Saku remembers your device, custom size, zoom, and frame settings in Chrome. Screenshots and recordings stay on your computer.",
            "Use Saku in desktop Chrome to check layout. For iOS or Android behavior, test on the device itself.",
            "Some sites block previews. Chrome also blocks extensions on built-in pages such as Settings.",
          ],
        },
      ],
    },
    commands: {
      terminalLabel: "Terminal",
      regionAria: "Installation commands",
      copy: "Copy",
      copied: "Copied",
      copyAria: "Copy commands",
      copiedAria: "Copied commands",
      manualFallback: "Select the commands below to copy them manually.",
    },
    notFound: {
      heading: "Page not found",
      copy: "Kubi checked every screen size, but nothing lives at this address. The page may have moved, or the URL might have a typo.",
      backHome: "Back to Saku",
      readDocs: "Read the docs",
      hintPrefix: "Looking for setup steps?",
      hintInstall: "Install Saku",
      hintOr: "or",
      hintReport: "report a broken link on GitHub",
    },
  },
  id: {
    meta: {
      imageAlt: "Pratinjau Saku untuk situs yang sama di ponsel, lipat, tablet, laptop, TV, dan jam. Uji 115 ukuran layar di Chrome.",
      homeTitle: "Saku · Simulator perangkat responsif untuk Chrome",
      homeDescription:
        "Pratinjau localhost dan situs web aktif di 115 ukuran ponsel, lipat, tablet, laptop, TV, dan jam langsung di Chrome desktop. Gratis, open-source, dan berjalan lokal.",
      docsTitle: "Cara menguji tampilan responsif dengan Saku",
      docsDescription:
        "Uji breakpoint, ubah ukuran perangkat, serta ambil tangkapan layar dan rekaman lokal di Saku.",
      installTitle: "Pasang Saku di Chrome",
      installDescription:
        "Pasang Saku dari Chrome Web Store atau bangun dari kode sumber di Chrome desktop.",
      changelogTitle: "Catatan rilis · Saku",
      changelogDescription:
        "Lihat yang baru di Saku, ekstensi Chrome desktop untuk mengecek tampilan responsif.",
      privacyTitle: "Privasi dan izin Chrome · Saku",
      privacyDescription:
        "Pelajari cara Saku menggunakan izin Chrome, preferensi lokal, tangkapan tab, dan akses mikrofon opsional.",
      notFoundTitle: "Halaman tidak ditemukan · Saku",
    },
    common: {
      skipToContent: "Langsung ke konten",
      homeAria: "Beranda Saku",
      opensNewTab: " (membuka tab baru)",
      languageAria: "Bahasa",
      mainNavAria: "Utama",
      footerNavAria: "Tautan bawah",
      guidesNavAria: "Panduan",
      menu: "Menu",
      close: "Tutup",
      navigationTitle: "Navigasi",
      addToChrome: "Tambahkan ke Chrome",
      madeBy: "Dibuat oleh",
      nav: {
        demo: "Demo",
        features: "Fitur",
        docs: "Panduan",
        faq: "FAQ",
        changelog: "Catatan rilis",
        privacy: "Privasi",
        reportIssue: "Laporkan masalah",
        github: "GitHub",
      },
      guides: {
        installation: "Instalasi",
        usingSaku: "Cara pakai",
        privacy: "Privasi",
      },
    },
    home: {
      heroLine1: "Setiap layar",
      heroLine2Prefix: "di dalam ",
      heroAccentWord: "saku",
      heroLead:
        "Pratinjau localhost dan situs web aktif di 40 ukuran ponsel dan tablet langsung di dalam tab Chrome yang sedang dibuka.",
      heroPeekAria: "Ketuk agar Kubi mengintip dari saku",
      watchDemo: "Lihat cara kerjanya",
      freeNote:
        "Gratis, open-source, dan berjalan lokal. Seluruh 40 preset tersedia tanpa akun atau biaya langganan.",
      demo: {
        heading: "Lihat Saku bekerja di tab Chrome",
        lead: "Klik ikon saku di situs web atau server localhost untuk menguji ukuran ponsel dan tablet, memutar layar, memasukkan piksel CSS kustom, dan menyimpan tangkapan secara lokal.",
        videoAria:
          "Rekaman Saku v0.1.0 dibuka pada halaman aktif di Chrome desktop, beralih dari iPhone 17 Pro ke iPad mini, memutar ke lanskap, menerapkan viewport kustom 360 kali 740 piksel CSS, serta membuka panel tangkapan layar dan rekaman video lokal.",
        posterAlt:
          "Simulator Saku terbuka di dalam Chrome menampilkan panduan jalur di bingkai iPhone 17 Pro dengan bilah kontrol vertikal di sebelah kanan.",
        playLabel: "Putar",
        playAria: "Putar demo",
        pauseLabel: "Jeda",
        pauseAria: "Jeda demo",
        replayLabel: "Putar dari awal",
        chaptersAria: "Langkah demo",
        recordedNote: "Direkam langsung dari Saku v0.1.0 di Chrome desktop.",
        reducedMotionHint:
          "Dijeda karena preferensi kurangi gerak aktif. Pilih Putar atau tab mana saja untuk melihat cuplikan layarnya.",
        fallbackMessage:
          "Pemutaran video tidak tersedia di browser ini. Pilih langkah di atas atau buka panduan penggunaan.",
        chapters: [
          {
            id: "open",
            label: "Buka di tab",
            description:
              "Buka pratinjau langsung yang bisa digulir sementara halaman asli dan formulir tetap utuh di belakangnya.",
          },
          {
            id: "presets",
            label: "40 preset",
            description:
              "Saring ponsel dan tablet menurut model, merek, atau piksel, lalu lihat tata letak menyesuaikan langsung.",
          },
          {
            id: "custom",
            label: "Viewport kustom",
            description:
              "Putar ke lanskap atau ketik piksel CSS presisi sementara skala zoom tetap terpisah dari tata letak.",
          },
          {
            id: "capture",
            label: "Ekspor lokal",
            description:
              "Simpan tangkapan layar berbingkai, halaman penuh, atau klip WebM lokal tanpa keluar dari browser.",
          },
        ],
      },
      compare: {
        heading: "Cek tampilan mobile tanpa mengganggu alur kerja",
        lead: "Mengecilkan jendela Chrome desktop mentok di sekitar 500 px, sementara DevTools membelah tab saat Anda hanya ingin mengecek tampilan sekilas. Saku memberi ruang pratinjau yang bersih dan gratis tepat di atas halaman, tanpa preset yang dikunci Pro.",
        beforeTag: "Tanpa Saku",
        beforeTitle: "Pratinjau sempit dan perangkat dikunci",
        beforePoints: [
          "DevTools membelah tab jadi dua hanya untuk melihat lebar ponsel",
          "Sebagian ekstensi mengunci beberapa ponsel dan tablet di paket Pro",
          "Tangkapan layar untuk laporan bug harus dipotong manual",
        ],
        afterTag: "Dengan Saku",
        afterTitle: "Kanvas mobile lega, semua preset terbuka",
        afterAlt:
          "Simulator Saku menampilkan situs Ridgeline di tengah bingkai iPhone 17 Pro dengan bilah kontrol vertikal di sebelah kanan.",
        afterPoints: [
          "Bingkai perangkat tampil lega di tengah sementara tab desktop tetap utuh",
          "Seluruh 40 preset ponsel dan tablet gratis, open-source, dan berjalan lokal",
          "Simpan PNG, WebP, atau WebM sekali klik langsung ke perangkat Anda",
        ],
      },
      showcase: {
        heading: "Setiap layar layak dibangun dengan presisi.",
        lead: "Saku menyatukan 40 preset perangkat, ukuran CSS presisi, dan ekspor lokal dalam satu klik, gratis dan open-source.",
        adaptive: {
          groupAria: "Ganti pratinjau antara tampilan ponsel, tablet, dan lanskap",
          phone: "Ponsel",
          tablet: "Tablet",
          landscape: "Lanskap",
          pauseCycle: "Jeda pergantian perangkat",
          playCycle: "Putar pergantian perangkat",
          tabletAlt:
            "Simulator Saku menampilkan situs Ridgeline di dalam bingkai potret iPad mini berukuran 744 kali 1133 piksel CSS.",
          landscapeAlt:
            "Simulator Saku menampilkan situs Ridgeline diputar ke lanskap pada bingkai iPad mini berukuran 1133 kali 744 piksel CSS dengan tata letak dua kolom.",
        },
        spotlights: [
          {
            id: "library",
            title: "40 preset, tanpa paywall",
            copy: "Saring ponsel dan tablet menurut model, merek, atau ukuran piksel tanpa perlu membuat akun.",
            spec: "Apple · Samsung · Google Pixel · Xiaomi · vivo · iPad · Galaxy Tab",
            image: "/feature-library.png",
            alt: "Pustaka perangkat Saku terbuka di samping pratinjau iPhone 17 Pro, menampilkan 40 preset ponsel dan tablet yang dapat dicari.",
          },
          {
            id: "viewport",
            title: "Piksel CSS kustom dan rotasi langsung",
            copy: "Masukkan lebar atau tinggi 1 hingga 16.384 px, putar ke lanskap, atur bingkai atau bilah sistem, dan zoom tanpa mengubah tata letak.",
            spec: "1 hingga 16.384 piksel CSS · Potret & lanskap · Bingkai & bilah sistem",
            image: "/feature-viewport.png",
            alt: "Panel Viewport settings Saku terbuka di samping pratinjau kustom 360 kali 740 piksel CSS.",
          },
          {
            id: "capture",
            title: "Tangkapan layar dan video WebM lokal",
            copy: "Ekspor bingkai perangkat, area situs, halaman penuh hingga 30 layar, atau latar berwarna, plus rekaman WebM lokal dengan penunjuk sentuh opsional.",
            spec: "PNG · WebP · JPEG · WebM · Tanpa unggahan",
            image: "/feature-capture.png",
            alt: "Panel Screenshot dan Record video Saku menampilkan opsi Device, Website only, Full page, Backdrop, kualitas video, penunjuk sentuh, dan mikrofon.",
          },
        ],
      },
      architecture: {
        heading: "Semua tetap berjalan di browser Anda.",
        lead: "Saku berjalan sepenuhnya secara lokal di Chrome desktop dengan tiga izin minimal dan tanpa server eksternal.",
        permissionsLabel: "Izin manifest Chrome",
        privacyLink: "Lihat rincian privasi dan izin",
        items: [
          {
            id: "localhost",
            kubi: "phone",
            title: "Localhost dan tab aktif",
            copy: "Uji server pengembangan Next.js, Vite, dan hot reload lokal maupun halaman HTTP(S) biasa.",
          },
          {
            id: "private",
            kubi: "blocked",
            title: "Tanpa akun, analitik, atau unggahan",
            copy: "Tanpa login, tanpa telemetri, dan tidak ada isi halaman yang keluar dari browser Anda.",
          },
          {
            id: "storage",
            kubi: "saved",
            title: "Preferensi tersimpan lokal di Chrome",
            copy: "Perangkat aktif, ukuran kustom, zoom, dan visibilitas bingkai disimpan lokal tanpa mencatat riwayat URL.",
          },
          {
            id: "memory",
            kubi: "recording",
            title: "Tangkapan di memori sampai diekspor",
            copy: "Tangkapan layar dan rekaman WebM tetap di memori browser sampai Anda mengunduh, menyalin, atau keluar.",
          },
        ],
      },
      faq: {
        heading: "Sebelum memasang",
        lead: "Jawaban jujur soal dukungan localhost, batas emulasi, dan tangkapan lokal.",
        privacyLink: "Privasi dan izin",
        items: [
          {
            question: "Apakah Saku bisa dipakai di localhost?",
            answer:
              "Bisa. Buka server pengembangan Next.js, Vite, atau server lokal lainnya di Chrome desktop lalu klik Saku. Hot reload tetap berjalan selama halaman mengizinkan tampilan frame.",
          },
          {
            question: "Apakah Saku menjalankan Safari seluler atau OS Android?",
            answer:
              "Tidak. Saku merender situs Anda di Chrome desktop pada ukuran viewport CSS yang dipilih. Bingkai perangkat dan bilah browser hanya panduan visual, dan Saku melengkapi Chrome DevTools, bukan menggantikan pengujian di perangkat fisik.",
          },
          {
            question: "Mengapa sebagian situs gagal terbuka di pratinjau?",
            answer:
              "Sebagian situs mengirim header yang memblokir penyematan iframe, Chrome membatasi ekstensi pada halaman internal chrome://, dan pengalihan ke domain lain dapat memutus pratinjau. Buka alamat tujuannya langsung atau uji di tab biasa.",
          },
          {
            question: "Ke mana tangkapan layar dan rekaman saya disimpan?",
            answer:
              "Tidak dikirim ke mana pun kecuali Anda menyimpannya. Saku menyimpan tangkapan di memori browser sampai Anda mengunduh, menyalin, atau keluar. Perekaman video memerlukan Chrome desktop dengan dukungan region capture di HTTPS atau localhost, dan mikrofon selalu mati secara bawaan.",
          },
          {
            question: "Mengapa Saku gratis, dan bagaimana cara memasangnya?",
            answer:
              "Saku gratis dan bersumber terbuka. Semua preset perangkat tersedia tanpa akun. Pasang dari Chrome Web Store atau bangun dari kode sumber.",
          },
        ],
      },
      closing: {
        heading: "Uji Saku di proyek berikutnya.",
        leadPrefix: "Perangkat favorit belum tersedia atau menemukan bug tata letak?",
        linkLabel: "Buka issue di GitHub.",
      },
    },
    changelog: {
      heading: "Yang baru di Saku",
      tryHeading: "Coba Saku di situs Anda",
      tryDescription: "Pratinjau situs Anda dengan preset perangkat atau ukuran kustom.",
      readDocs: "Baca panduan penggunaan.",
      releases: [
        {
          version: "v0.5.0",
          published: { date: "2026-12-21", label: "21 Desember 2026" },
          tag: "Rilis terbaru",
          summary: "Uji halaman yang sama di 115 preset, dari jam tangan hingga monitor ultrawide.",
          demo: {
            mp4: "/saku-v050-demo.mp4",
            webm: "/saku-v050-demo.webm",
            poster: "/v050-demo-poster.png",
            ariaLabel:
              "Demo Saku v0.5.0 dibuka pada halaman cuaca di Chrome desktop, menelusuri 115 preset yang dikelompokkan berdasarkan merek, menandai favorit, membuka tab Favorites dan Recent, menguji Round watch L dengan Crown scroll, membuka Galaxy Z Fold 6 dari mode Cover ke Span, Left, dan Two windows tanpa memuat ulang, mengubah iPad Air 11 inci M2 ke panel Half, mengaktifkan Desktop bars dan Display scale 150% di MacBook Pro 14 inci, mengecek panduan overscan 5% dan tombol remote di Full HD TV, lalu ditutup di monitor Ultrawide QHD.",
            alt: "Saku v0.5.0 menampilkan dua jendela berdampingan halaman cuaca Kestrel di dalam bingkai Galaxy Z Fold 6 terbuka dengan kontrol panel lipat di bagian bawah.",
            caption:
              "115 preset di 7 jenis perangkat: grup merek, favorit, crown jam bundar, perangkat lipat, panel tablet, skala desktop, overscan TV, hingga ultrawide.",
          },
          sections: [
            {
              id: "library",
              title: "Simpan perangkat untuk pengujian rutin",
              items: [
                "Pilih ponsel berdasarkan merek, tandai favorit, dan buka kembali sepuluh perangkat terakhir.",
                "Lipat dan buka enam perangkat lipat tanpa memuat ulang halaman. Coba satu panel, rentangkan halaman ke dua sisi atau buka dua jendela.",
                "Periksa panel tablet, skala desktop, overscan TV, dan layar jam berbentuk lingkaran.",
              ],
            },
          ],
          notesTitle: "Akurasi pratinjau",
          notes: ["Semua preset memakai Chrome desktop. Preset generik memakai ukuran CSS tertentu. Bilah sistem dan detail fisik perangkat berupa perkiraan."],
        },
        {
          version: "v0.4.0",
          published: { date: "2026-12-20", label: "20 Desember 2026" },
          summary: "Periksa apakah tombol pembayaran masih terlihat saat pembeli mengetik kode pos.",
          demo: {
            mp4: "/saku-v040-demo.mp4",
            webm: "/saku-v040-demo.webm",
            poster: "/v040-demo-poster.png",
            ariaLabel:
              "Demo Saku v0.4.0 dibuka pada halaman checkout di Chrome desktop, menampilkan iPhone 17 Pro yang beralih dari keyboard email ke papan angka bersama panduan area aman, Galaxy S26 yang memberi ruang formulir lebih lega pada papan angka serta membandingkan Gestures dan Three buttons, Pixel 8a berputar ke lanskap dengan Always show dan mengekspor tangkapan perangkat bersih tanpa panduan area aman, serta iPhone 17 Pro menggeser daftar horizontal dan halaman vertikal dengan Drag to scroll lalu mengetuk jam untuk kembali ke atas.",
            alt: "Saku v0.4.0 menampilkan halaman checkout di dalam bingkai grafit iPhone 17 Pro dengan keyboard email iOS, panduan area aman, dan metrik Viewport settings di sisi kanan.",
            caption:
              "Keyboard perangkat, panduan area aman, navigasi Android, rotasi lanskap, tangkapan perangkat bersih, Drag to scroll, dan klik jam untuk kembali ke atas pada bingkai grafit.",
          },
          sections: [
            {
              id: "keyboard",
              title: "Uji formulir di layar kecil",
              items: [
                "Saku memilih satu dari tujuh tata letak keyboard sesuai perangkat. Di ponsel dan tablet Galaxy, ruang untuk formulir bertambah saat Anda beralih ke papan angka.",
                "Pilih perangkat, aktifkan Show system bars, lalu buka Viewport settings. Pilih On focus di Keyboard agar tata letak tombol mengikuti jenis kolom. Gunakan keyboard komputer untuk mengetik.",
                "Pilih Always show agar keyboard tetap terlihat saat memutar perangkat atau mengambil gambar perangkat. Website only dan Full page menyembunyikan keyboard.",
              ],
            },
            {
              id: "edges",
              title: "Periksa tepi layar",
              items: [
                "Aktifkan Show safe areas untuk menandai bagian yang mungkin tertutup. Bandingkan Screen, Page, dan Visible area saat menggulir. Panduan tidak ikut dalam hasil tangkapan.",
                "Di ponsel Android, bandingkan Gestures dan Three buttons di Navigation. Di iPhone, klik jam untuk kembali ke atas halaman.",
                "Aktifkan Drag to scroll untuk menggeser halaman atau daftar horizontal dengan mouse. Tahan Shift untuk memilih teks.",
              ],
            },
          ],
          notesTitle: "Tentang simulasi",
          notes: [
            "Semua bingkai memakai warna hitam grafit dengan detail tepi, tombol, dan kamera yang diperbarui.",
            "Ukuran keyboard dan area aman adalah perkiraan di Chrome desktop. Pengaturan baru kembali ke nilai awal saat Anda keluar dari simulator.",
          ],
        },
        {
          version: "v0.3.0",
          published: { date: "2026-12-19", label: "19 Desember 2026" },
          summary: "Di pratinjau ponsel, bilah alamat kini bisa mengecil saat Anda menggulir ke bawah. Gulir ke atas untuk membukanya kembali.",
          demo: {
            mp4: "/saku-v030-demo.mp4",
            webm: "/saku-v030-demo.webm",
            poster: "/v030-demo-poster.png",
            ariaLabel:
              "Demo Saku v0.3.0 dibuka dari toolbar Chrome pada halaman desktop, menampilkan bilah alamat mengambang Safari mengecil saat digulir di iPhone 17 Pro, beralih ke Pixel 8a dengan bilah Chrome yang menghilang saat digulir, beralih ke Galaxy S26 Ultra dengan Samsung Internet, serta mengatur Toolbar dan Bar theme di Viewport settings.",
            alt: "Saku v0.3.0 menampilkan panduan jalur di dalam bingkai iPhone 17 Pro dengan bilah alamat Safari mengambang di atas halaman dan kontrol simulator di sisi kanan.",
            caption:
              "Bilah alamat dinamis untuk Safari, Chrome, dan Samsung Internet, serta pengaturan Toolbar dan Bar theme di Viewport settings.",
          },
          sections: [
            {
              id: "toolbar",
              title: "Bilah alamat browser",
              items: [
                "Pada pratinjau ponsel Pixel, Xiaomi, dan vivo, bilah alamat menghilang saat Anda menggulir ke bawah.",
                "Pada tampilan Safari, bilah alamat melayang di atas halaman saat ponsel dalam posisi tegak. Isi situs tetap terlihat hingga tepi bawah layar.",
                "Tampilan bilah alamat mengikuti perangkat yang Anda pilih. iPhone dan iPad memakai tampilan Safari, Galaxy memakai Samsung Internet, dan perangkat Android lainnya memakai Chrome.",
              ],
            },
            {
              id: "devices",
              title: "Tiga ponsel baru",
              items: [
                "iPhone 11, iPhone 13 mini, dan Pixel 8a kini tersedia di Device library. Totalnya ada 43 pilihan ponsel dan tablet.",
              ],
            },
          ],
          notesTitle: "Perlu diketahui",
          notes: [
            "Semua pratinjau menggunakan Chrome desktop. Di bilah browser simulasi, hanya tombol Refresh yang berfungsi.",
            "Jika Anda mengeklik bagian lain pada bilah Safari yang melayang, klik akan diteruskan ke situs di bawahnya.",
          ],
        },
        {
          version: "v0.2.0",
          published: { date: "2026-12-19", label: "19 Desember 2026" },
          summary:
            "Sebelumnya, situs yang memblokir pratinjau tersemat berhenti di layar Preview unavailable. Kini Saku membuka halaman tersebut langsung di dalam bingkai perangkat tanpa izin tambahan.",
          demo: {
            mp4: "/saku-v020-demo.mp4",
            webm: "/saku-v020-demo.webm",
            poster: "/v020-demo-poster.png",
            ariaLabel:
              "Demo Saku v0.2.0 yang membandingkan situs terblokir yang sebelumnya berhenti di layar Preview unavailable dengan halaman yang sama kini terbuka, bisa digulir, dan merespons langsung di dalam bingkai iPhone 17 Pro.",
            alt: "Saku v0.2.0 menampilkan situs yang sebelumnya terblokir langsung di dalam bingkai iPhone 17 Pro dengan kontrol simulator di sisi kanan.",
            caption:
              "Sebelumnya: Preview unavailable pada situs yang menolak bingkai. Sesudah di v0.2.0: halaman langsung terbuka di dalam bingkai perangkat.",
          },
          sections: [
            {
              id: "problem-solved",
              title: "Masalah yang diselesaikan",
              items: [
                "Halaman yang memblokir tampilan frame tidak lagi mentok tanpa jalan keluar saat Saku dibuka dari tab aktif.",
                "Saku menyesuaikan media query CSS dan satuan viewport yang terbaca agar pas dengan ukuran perangkat, lalu mengembalikannya seperti semula saat keluar.",
              ],
            },
            {
              id: "preview",
              title: "Tetap di dalam bingkai",
              items: [
                "Gulir, klik, dan periksa tata letak responsif pada situs yang sebelumnya terblokir tanpa meninggalkan bingkai perangkat.",
                "Tetap berjalan dengan tiga izin Chrome minimal yang sama (activeTab, scripting, dan storage).",
              ],
            },
          ],
          notesTitle: "Perlu diketahui",
          notes: [
            "Pada situs yang memblokir penyematan frame, interaksi berlaku di tab aktif dan berpindah halaman akan menutup simulator.",
            "Tangkapan layar Full page tidak tersedia pada situs yang dimuat langsung dari tab aktif. Gunakan mode Device, Website only, atau Backdrop.",
          ],
        },
        {
          version: "v0.1.0",
          published: { date: "2026-12-18", label: "18 Desember 2026" },
          tag: "Rilis pertama",
          summary:
            "Cek tampilan situs dan proyek lokal langsung dari tab Chrome. Pilih dari 40 preset ponsel dan tablet atau masukkan ukuran sendiri. Simpan tangkapan layar dan rekaman saat menguji.",
          demo: {
            mp4: "/saku-demo.mp4",
            webm: "/saku-demo.webm",
            poster: "/demo-poster.png",
            ariaLabel:
              "Rekaman Saku v0.1.0 dibuka pada halaman aktif di Chrome desktop, beralih dari iPhone 17 Pro ke iPad mini, memutar ke lanskap, menerapkan viewport kustom 360 kali 740 piksel CSS, serta membuka panel tangkapan layar dan rekaman video lokal.",
            alt: "Situs web di dalam bingkai ponsel dengan kontrol pratinjau Saku di sisi kanan.",
            caption: "Kontrol pratinjau dan rekaman Saku di Chrome desktop.",
          },
          sections: [
            {
              id: "preview",
              title: "Tetap di tab yang sama",
              items: [
                "Buka Saku dari toolbar Chrome. Halaman asli tetap terbuka, termasuk isian formulir yang belum dikirim.",
                "Muat ulang pratinjau, kembali atau maju ke halaman lain, atau salin tautannya dari kontrol di samping.",
                "Tekan Esc atau pilih Exit simulator untuk kembali ke halaman asli.",
              ],
            },
            {
              id: "devices",
              title: "Uji berbagai ukuran layar",
              items: [
                "Cari preset 34 ponsel dan 6 tablet berdasarkan model, merek, atau ukuran layar. Anda juga bisa memasukkan lebar dan tinggi sendiri.",
                "Beralih antara potret dan lanskap. Perbesar pratinjau untuk melihat detail atau pilih Fit to window agar seluruh perangkat terlihat. Zoom tidak mengubah tata letak halaman.",
                "Sembunyikan bingkai perangkat atau bilah browser agar fokus pada halaman.",
              ],
            },
            {
              id: "capture",
              title: "Simpan hasil pratinjau",
              items: [
                "Simpan atau salin tangkapan layar perangkat, area situs saja, atau seluruh halaman. Tangkapan halaman penuh mencakup hingga 30 layar.",
                "Rekam video hingga lima menit. Anda bisa menampilkan penunjuk sentuh atau menambahkan hitung mundur. Mikrofon hanya aktif jika Anda menyalakannya.",
              ],
            },
          ],
          notesTitle: "Perlu diketahui",
          notes: [
            "Saku mengingat perangkat, ukuran, zoom, dan pengaturan bingkai di Chrome. Tangkapan layar dan rekaman tetap tersimpan di komputer Anda.",
            "Gunakan Saku di Chrome desktop untuk mengecek tata letak. Untuk menguji perilaku di iOS atau Android, gunakan perangkatnya langsung.",
            "Beberapa situs memblokir pratinjau. Chrome juga membatasi ekstensi di halaman bawaannya, seperti Pengaturan.",
          ],
        },
      ],
    },
    commands: {
      terminalLabel: "Terminal",
      regionAria: "Perintah instalasi",
      copy: "Salin",
      copied: "Tersalin",
      copyAria: "Salin perintah",
      copiedAria: "Tersalin ke papan klip",
      manualFallback: "Pilih perintah di bawah ini untuk menyalinnya secara manual.",
    },
    notFound: {
      heading: "Halaman tidak ditemukan",
      copy: "Kubi sudah memeriksa semua ukuran layar, tetapi tidak ada halaman di alamat ini. Tautan mungkin sudah dipindahkan atau alamatnya salah ketik.",
      backHome: "Kembali ke Saku",
      readDocs: "Baca panduan",
      hintPrefix: "Mencari langkah pemasangan?",
      hintInstall: "Pasang Saku",
      hintOr: "atau",
      hintReport: "laporkan tautan rusak di GitHub",
    },
  },
};
