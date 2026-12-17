import type { Locale } from "./i18n";

const labels = {
  en: {
    preview: "Cramped preview",
    minWidth: "500 px min",
    devtools: "DevTools",
    modalTitle: "Upgrade to Pro",
    locked: "Some devices locked behind Pro",
    clipped: "Clipped",
  },
  id: {
    preview: "Pratinjau sempit",
    minWidth: "Min 500 px",
    devtools: "DevTools",
    modalTitle: "Upgrade ke Pro",
    locked: "Sebagian perangkat terkunci Pro",
    clipped: "Terpotong",
  },
} as const;

export function BeforeGraphic({ locale }: { locale: Locale }) {
  const l = labels[locale];

  return (
    <svg
      className="before-graphic"
      viewBox="0 0 960 620"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id="before-ridgeline-pane">
          <rect x="48" y="148" width="398" height="424" rx="8" />
        </clipPath>
        <clipPath id="before-ridgeline-art">
          <rect x="64" y="196" width="366" height="122" rx="8" />
        </clipPath>
      </defs>

      {/* Light neutral desktop browser shell matching after-saku.png */}
      <rect width="960" height="620" fill="#f3f5f0" />
      <rect width="960" height="58" fill="#ffffff" />
      <line x1="0" y1="58" x2="960" y2="58" stroke="#d4dfd0" strokeWidth="2" />

      {/* Window controls and address bar */}
      <circle cx="34" cy="29" r="6.5" fill="#d4dfd0" />
      <circle cx="56" cy="29" r="6.5" fill="#d4dfd0" />
      <circle cx="78" cy="29" r="6.5" fill="#d4dfd0" />
      <rect
        x="116"
        y="13"
        width="680"
        height="32"
        rx="8"
        fill="#f5f6ee"
        stroke="#d4dfd0"
        strokeWidth="1.5"
      />
      <text
        x="140"
        y="34"
        fill="#4b5a50"
        fontSize="15"
        fontFamily="var(--font-geist-mono), monospace"
      >
        localhost:3000
      </text>

      {/* Left half: real Ridgeline trail page squeezed and clipped beside DevTools */}
      <rect
        x="26"
        y="82"
        width="442"
        height="512"
        rx="12"
        fill="#ffffff"
        stroke="#d4dfd0"
        strokeWidth="1.5"
      />
      <rect x="26" y="82" width="442" height="44" rx="12" fill="#edf1e7" />
      <rect x="26" y="114" width="442" height="12" fill="#edf1e7" />
      <line x1="26" y1="126" x2="468" y2="126" stroke="#d4dfd0" strokeWidth="1.5" />
      <text
        x="46"
        y="109"
        fill="#4b5a50"
        fontSize="13.5"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), monospace"
      >
        {l.preview} · {l.minWidth}
      </text>

      {/* Squeezed Ridgeline page matching after-saku.png */}
      <rect
        x="48"
        y="148"
        width="398"
        height="424"
        rx="8"
        fill="#f6f7f0"
        stroke="#dce3d5"
        strokeWidth="1.5"
      />
      <g clipPath="url(#before-ridgeline-pane)">
        {/* Top brand row overflowing right edge */}
        <path d="M68 178l9-14 6 9 5-7 8 12z" fill="#182a25" />
        <text
          x="104"
          y="177"
          fill="#202722"
          fontSize="14.5"
          fontWeight="650"
          fontFamily="var(--font-geist-sans), sans-serif"
        >
          Ridgeline
        </text>
        <text
          x="260"
          y="176"
          fill="#4b5a50"
          fontSize="12.5"
          fontFamily="var(--font-geist-sans), sans-serif"
        >
          Trails
        </text>
        <text
          x="312"
          y="176"
          fill="#4b5a50"
          fontSize="12.5"
          fontFamily="var(--font-geist-sans), sans-serif"
        >
          Maps
        </text>
        <text
          x="362"
          y="176"
          fill="#4b5a50"
          fontSize="12.5"
          fontFamily="var(--font-geist-sans), sans-serif"
        >
          Weather
        </text>
        <text
          x="426"
          y="176"
          fill="#4b5a50"
          fontSize="12.5"
          fontFamily="var(--font-geist-sans), sans-serif"
        >
          Gear
        </text>

        {/* Mini Ridgeline landscape */}
        <g clipPath="url(#before-ridgeline-art)">
          <rect x="64" y="196" width="366" height="122" fill="#dcecd9" />
          <circle cx="332" cy="236" r="24" fill="#eb8a54" />
          <path
            d="M64 268 L130 232 L176 248 L254 210 L358 268 L430 236 V318 H64 Z"
            fill="#8fb892"
          />
          <path
            d="M64 252 Q160 264 274 294 Q354 266 430 260 V318 H64 Z"
            fill="#578a6c"
          />
          <path
            d="M64 312 Q208 264 430 288 V318 H64 Z"
            fill="#a7cc7f"
          />
          <path
            d="M170 318 Q198 296 278 286 Q298 283 276 272 Q334 282 280 294 Q246 301 232 318 Z"
            fill="#f7f1d5"
          />
          <path
            d="M72 318 L92 268 L112 318 M374 318 L398 258 L422 318"
            fill="#244533"
          />
        </g>

        {/* Cramped trail copy getting clipped at the right edge */}
        <text
          x="66"
          y="346"
          fill="#4b5a50"
          fontSize="11.5"
          fontWeight="600"
          letterSpacing="1.1"
          fontFamily="var(--font-geist-mono), monospace"
        >
          TRAIL GUIDE / 01
        </text>
        <text
          x="66"
          y="386"
          fill="#182a25"
          fontSize="31"
          fontWeight="700"
          fontFamily="Georgia, serif"
        >
          Above the tree line
        </text>
        <text
          x="66"
          y="414"
          fill="#4b5a50"
          fontSize="13.5"
          fontFamily="var(--font-geist-sans), sans-serif"
        >
          Follow the ridge through a quiet pine forest to a wide view
        </text>

        {/* Button & cramped metrics */}
        <rect x="66" y="434" width="144" height="36" rx="18" fill="#182a25" />
        <text
          x="88"
          y="457"
          fill="#f5f6ee"
          fontSize="13"
          fontWeight="600"
          fontFamily="var(--font-geist-sans), sans-serif"
        >
          Explore the trail
        </text>

        <line x1="66" y1="494" x2="430" y2="494" stroke="#dce3d5" strokeWidth="1.5" />
        <text
          x="66"
          y="518"
          fill="#202722"
          fontSize="13"
          fontWeight="600"
          fontFamily="var(--font-geist-sans), sans-serif"
        >
          Distance
        </text>
        <text
          x="426"
          y="518"
          textAnchor="end"
          fill="#4b5a50"
          fontSize="13"
          fontFamily="var(--font-geist-mono), monospace"
        >
          8.2 km
        </text>
        <line x1="66" y1="534" x2="430" y2="534" stroke="#dce3d5" strokeWidth="1.5" />
        <text
          x="66"
          y="557"
          fill="#202722"
          fontSize="13"
          fontWeight="600"
          fontFamily="var(--font-geist-sans), sans-serif"
        >
          Ascent
        </text>
        <text
          x="426"
          y="557"
          textAnchor="end"
          fill="#4b5a50"
          fontSize="13"
          fontFamily="var(--font-geist-mono), monospace"
        >
          420 m
        </text>

        {/* Horizontal overflow clip indicator on right edge */}
        <line
          x1="444"
          y1="148"
          x2="444"
          y2="572"
          stroke="#244533"
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />
      </g>

      {/* Subtle clipped badge on the viewport wall */}
      <rect
        x="356"
        y="440"
        width="82"
        height="24"
        rx="6"
        fill="#244533"
      />
      <text
        x="397"
        y="456"
        textAnchor="middle"
        fill="#f5f6ee"
        fontSize="11"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), monospace"
      >
        {l.clipped}
      </text>

      {/* Right half: cramped DevTools pane */}
      <rect
        x="490"
        y="82"
        width="444"
        height="512"
        rx="12"
        fill="#f7f8f4"
        stroke="#d4dfd0"
        strokeWidth="1.5"
      />
      <rect x="490" y="82" width="444" height="44" rx="12" fill="#edf1e7" />
      <rect x="490" y="114" width="444" height="12" fill="#edf1e7" />
      <line x1="490" y1="126" x2="934" y2="126" stroke="#d4dfd0" strokeWidth="1.5" />
      <text
        x="512"
        y="109"
        fill="#4b5a50"
        fontSize="13.5"
        fontFamily="var(--font-geist-mono), monospace"
      >
        {l.devtools} · Elements · Console · Styles
      </text>

      {/* Real inspector markup lines behind paywall modal */}
      <g
        fill="#687c6f"
        fontSize="12.5"
        fontFamily="var(--font-geist-mono), monospace"
      >
        <text x="512" y="158">&lt;main class=&quot;trail-page&quot;&gt;</text>
        <text x="530" y="182">&lt;header class=&quot;site-nav&quot;&gt;...&lt;/header&gt;</text>
        <text x="530" y="206">&lt;h1&gt;Above the tree line&lt;/h1&gt;</text>
        <text x="512" y="538">&lt;section class=&quot;metrics&quot;&gt;...&lt;/section&gt;</text>
        <text x="512" y="562">&lt;/main&gt;</text>
      </g>

      {/* Paywalled extension preset card overlay */}
      <rect
        x="514"
        y="236"
        width="396"
        height="268"
        rx="14"
        fill="#ffffff"
        stroke="#687c6f"
        strokeWidth="1.5"
      />
      <text
        x="540"
        y="278"
        fill="#202722"
        fontSize="19"
        fontWeight="680"
        fontFamily="var(--font-geist-sans), sans-serif"
      >
        {l.modalTitle}
      </text>
      <text
        x="540"
        y="303"
        fill="#4b5a50"
        fontSize="13.5"
        fontFamily="var(--font-geist-sans), sans-serif"
      >
        {l.locked}
      </text>

      {/* 3 locked device tiles */}
      {[
        { x: 540, name: "iPhone 17 Pro", dim: "402 × 874" },
        { x: 658, name: "Pixel 11", dim: "411 × 923" },
        { x: 776, name: "iPad mini", dim: "744 × 1133" },
      ].map((tile) => (
        <g key={tile.name}>
          <rect
            x={tile.x}
            y="330"
            width="108"
            height="148"
            rx="10"
            fill="#f5f6ee"
            stroke="#d4dfd0"
            strokeWidth="1.5"
          />
          <rect x={tile.x + 43} y="366" width="22" height="18" rx="4" fill="#4b5a50" />
          <path
            d={`M ${tile.x + 48} 366 v -7 a 6 6 0 0 1 12 0 v 7`}
            fill="none"
            stroke="#4b5a50"
            strokeWidth="2.4"
          />
          <text
            x={tile.x + 54}
            y="418"
            textAnchor="middle"
            fill="#202722"
            fontSize="12"
            fontWeight="620"
            fontFamily="var(--font-geist-sans), sans-serif"
          >
            {tile.name}
          </text>
          <text
            x={tile.x + 54}
            y="440"
            textAnchor="middle"
            fill="#4b5a50"
            fontSize="11"
            fontFamily="var(--font-geist-mono), monospace"
          >
            {tile.dim}
          </text>
        </g>
      ))}
    </svg>
  );
}
