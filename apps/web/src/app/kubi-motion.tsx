"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { copy, type Locale, type SpotlightCopy } from "./i18n";

export type KubiName =
  | "hello"
  | "phone"
  | "tablet"
  | "wide"
  | "searching"
  | "screenshot"
  | "blocked"
  | "saved"
  | "recording"
  | "idea"
  | "thanks"
  | "not-found";

const ReducedMotionContext = createContext(false);

export function KubiMotionProvider({ children }: { children: ReactNode }) {
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (matches: boolean) => setPrefersReduced(matches);
    sync(query.matches);

    const handleChange = (event: MediaQueryListEvent) => sync(event.matches);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  return (
    <ReducedMotionContext.Provider value={prefersReduced}>
      {children}
    </ReducedMotionContext.Provider>
  );
}

export function Kubi({
  name,
  width,
  height,
  className,
  priority = false,
  alt = "",
}: {
  name: KubiName;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
  alt?: string;
}) {
  const prefersReduced = useContext(ReducedMotionContext);
  const src = prefersReduced
    ? `/kubi/static/${name}.svg`
    : `/kubi/motion/${name}.svg`;

  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt={alt}
      className={className}
      unoptimized
      preload={priority}
      fetchPriority={priority ? "high" : undefined}
    />
  );
}

const VIEWPORT_MODES = [
  {
    id: "phone" as const,
    dim: "360 × 740 CSS px",
    image: "/feature-viewport.png",
  },
  {
    id: "tablet" as const,
    dim: "744 × 1133 CSS px",
    image: "/feature-viewport-tablet.png",
  },
  {
    id: "wide" as const,
    dim: "1133 × 744 CSS px",
    image: "/feature-viewport-landscape.png",
  },
] as const;

export function ViewportSpotlight({
  locale,
  item,
}: {
  locale: Locale;
  item: SpotlightCopy;
}) {
  const prefersReduced = useContext(ReducedMotionContext);
  const adaptive = copy[locale].home.showcase.adaptive;
  const [activeIndex, setActiveIndex] = useState(0);
  const [manualCycle, setManualCycle] = useState<boolean | null>(null);
  const [pointerPaused, setPointerPaused] = useState(false);

  const effectiveCycle = manualCycle ?? !prefersReduced;
  const isCycling = effectiveCycle && !pointerPaused;

  useEffect(() => {
    if (!isCycling) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % VIEWPORT_MODES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isCycling]);

  const activeMode = VIEWPORT_MODES[activeIndex] ?? VIEWPORT_MODES[0];
  const labels = [adaptive.phone, adaptive.tablet, adaptive.landscape] as const;
  const alts = [item.alt, adaptive.tabletAlt, adaptive.landscapeAlt] as const;

  const handleSelect = (index: number) => {
    setActiveIndex(index);
    setManualCycle(false);
  };

  const toggleCycle = () => {
    setManualCycle(!effectiveCycle);
  };

  return (
    <article className="spotlight spotlight-flip">
      <div className="spotlight-media" data-reveal="right">
        <div className="spotlight-media-stage">
          {VIEWPORT_MODES.map((mode, index) => {
            const active = index === activeIndex;
            return (
              <Image
                key={mode.id}
                src={mode.image}
                width={1120}
                height={700}
                alt={active ? alts[index] : ""}
                aria-hidden={active ? undefined : true}
                className={
                  active
                    ? "spotlight-media-frame is-active"
                    : "spotlight-media-frame"
                }
                unoptimized
              />
            );
          })}
        </div>
      </div>

      <div
        className="spotlight-copy"
        data-reveal="left"
        style={{ "--reveal-delay": "100ms" } as CSSProperties}
      >
        <h3>{item.title}</h3>
        <p>{item.copy}</p>

        <div
          className="kubi-adaptive"
          role="group"
          aria-label={adaptive.groupAria}
          onMouseEnter={() => setPointerPaused(true)}
          onMouseLeave={() => setPointerPaused(false)}
          onFocus={() => setPointerPaused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setPointerPaused(false);
            }
          }}
        >
          <div className="kubi-adaptive-stage" aria-hidden="true">
            <div key={activeMode.id} className="kubi-adaptive-pop">
              <Kubi
                name={activeMode.id}
                width={92}
                height={92}
                className="kubi-adaptive-figure"
              />
            </div>
          </div>

          <div className="kubi-adaptive-head">
            <p className="kubi-adaptive-dim">{activeMode.dim}</p>
            <button
              type="button"
              className="kubi-adaptive-cycle"
              aria-label={
                effectiveCycle ? adaptive.pauseCycle : adaptive.playCycle
              }
              title={effectiveCycle ? adaptive.pauseCycle : adaptive.playCycle}
              onClick={toggleCycle}
            >
              {effectiveCycle ? (
                <Pause aria-hidden="true" />
              ) : (
                <Play aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="kubi-adaptive-tabs">
            {VIEWPORT_MODES.map((mode, index) => (
              <button
                key={mode.id}
                type="button"
                className="kubi-adaptive-btn"
                aria-pressed={index === activeIndex}
                onClick={() => handleSelect(index)}
              >
                {labels[index]}
              </button>
            ))}
          </div>
        </div>

        <p className="spotlight-spec">{item.spec}</p>
      </div>
    </article>
  );
}
