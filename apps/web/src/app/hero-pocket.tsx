"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import Image from "next/image";
import { Kubi, type KubiName } from "./kubi-motion";

const PEEK_KUBI: readonly KubiName[] = [
  "hello",
  "phone",
  "tablet",
  "idea",
  "thanks",
];

export function HeroPocket({ peekLabel }: { peekLabel: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const reducedMotionRef = useRef(false);

  const [peekIndex, setPeekIndex] = useState(0);
  const [burstTick, setBurstTick] = useState(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (matches: boolean) => {
      reducedMotionRef.current = matches;
      if (matches && buttonRef.current) {
        buttonRef.current.style.setProperty("--px", "0");
        buttonRef.current.style.setProperty("--py", "0");
      }
    };
    sync(query.matches);
    const onChange = (event: MediaQueryListEvent) => sync(event.matches);
    query.addEventListener("change", onChange);

    return () => {
      query.removeEventListener("change", onChange);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const scheduleTilt = () => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const el = buttonRef.current;
      if (!el) return;
      el.style.setProperty("--px", targetRef.current.x.toFixed(3));
      el.style.setProperty("--py", targetRef.current.y.toFixed(3));
    });
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (reducedMotionRef.current || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    targetRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    };
    scheduleTilt();
  };

  const handlePointerLeave = () => {
    targetRef.current = { x: 0, y: 0 };
    scheduleTilt();
  };

  const handlePeek = () => {
    setPeekIndex((current) => (current + 1) % PEEK_KUBI.length);
    setBurstTick((current) => current + 1);
  };

  const activeKubi = PEEK_KUBI[peekIndex] ?? "hello";

  return (
    <button
      ref={buttonRef}
      type="button"
      className="pocket pocket-interactive"
      aria-label={peekLabel}
      style={{ "--px": 0, "--py": 0 } as CSSProperties}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handlePeek}
    >
      {/* Layer 1: Pocket ground shadow + back rim */}
      <svg
        className="pocket-layer pocket-back"
        viewBox="0 0 620 510"
        fill="none"
        stroke="#203f30"
        strokeWidth="7"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <ellipse cx="302" cy="477" rx="226" ry="14" fill="#dce7d4" stroke="none" />
        <path d="M69 261Q298 203 536 261L510 341H89Z" fill="#537f58" />
      </svg>

      {/* Layer 2: Tablet (independent depth + spring pop) */}
      <div
        key={`tablet-${burstTick}`}
        className={
          burstTick > 0
            ? "pocket-layer pocket-tablet is-burst"
            : "pocket-layer pocket-tablet"
        }
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 620 510"
          fill="none"
          stroke="#203f30"
          strokeWidth="7"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <defs>
            <clipPath id="hero-tablet-land">
              <rect width="269" height="143" rx="10" />
            </clipPath>
            <g id="hero-tablet-view" stroke="none" clipPath="url(#hero-tablet-land)">
              <rect width="269" height="143" fill="#dcecd9" />
              <circle cx="181" cy="49" r="27" fill="#ffb575" />
              <path d="M0 80 43 50 73 65 136 23 225 84 269 49V143H0" fill="#9dc49c" />
              <path d="m107 42 29-19 30 21-25-8-7 8-5-9" fill="#fcfff7" />
              <path d="M0 52Q56 63 154 110Q220 76 269 68V143H0" fill="#598f70" />
              <path d="M0 136Q107 75 269 105V143H0" fill="#b5dc89" />
              <path
                d="M51 143Q69 122 143 111Q162 108 142 96Q199 108 144 118Q111 125 101 143"
                fill="#fff9dc"
              />
              <path
                d="M4 67 19 48 15 59 27 75 22 75 33 97H6L9 112H0M0 94 53 132 77 143H0M176 143Q214 115 269 88V143"
                fill="#28573e"
              />
              <path
                id="hero-tablet-pine"
                fill="#28573e"
                d="M0 0-9 20H-5L-13 35H-7L-16 50H16L7 35H13L5 20H9Z"
                transform="translate(240 62)"
              />
              <use href="#hero-tablet-pine" x="-24" y="24" />
              <use href="#hero-tablet-pine" x="22" y="-15" />
              <use href="#hero-tablet-pine" x="-196" y="28" />
              <path
                stroke="#244533"
                strokeWidth="2.3"
                d="M49 33q6-1 9 4 3-5 9-4m0-13q5 0 7 4 3-4 7-4"
              />
            </g>
          </defs>
          <g transform="rotate(5 300 210)">
            <rect x="161" y="38" width="307" height="339" rx="26" fill="#80ab7c" />
            <rect x="153" y="36" width="307" height="339" rx="26" fill="#fffff9" />
            <circle cx="305" cy="49" r="3.3" fill="#203f30" stroke="none" />
            <path d="M175 84H438" strokeWidth="2.5" />
            <g fill="#244533" stroke="none">
              <circle cx="182" cy="68" r="4" />
              <circle cx="195" cy="68" r="4" />
              <circle cx="208" cy="68" r="4" />
            </g>
            <path d="M404 65h28m-28 7h28" strokeWidth="3.5" />
            <use href="#hero-tablet-view" x="172" y="99" />
            <path d="M185 262h105" strokeWidth="10" />
            <path d="M185 281h230" stroke="#b3c7ac" strokeWidth="8" />
          </g>
        </svg>
      </div>

      {/* Layer 3: Phone (independent depth + counter-tilt) */}
      <div
        key={`phone-${burstTick}`}
        className={
          burstTick > 0
            ? "pocket-layer pocket-phone is-burst"
            : "pocket-layer pocket-phone"
        }
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 620 510"
          fill="none"
          stroke="#203f30"
          strokeWidth="7"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <defs>
            <clipPath id="hero-phone-land">
              <rect width="269" height="143" rx="10" />
            </clipPath>
            <g id="hero-phone-view" stroke="none" clipPath="url(#hero-phone-land)">
              <rect width="269" height="143" fill="#dcecd9" />
              <circle cx="181" cy="49" r="27" fill="#ffb575" />
              <path d="M0 80 43 50 73 65 136 23 225 84 269 49V143H0" fill="#9dc49c" />
              <path d="m107 42 29-19 30 21-25-8-7 8-5-9" fill="#fcfff7" />
              <path d="M0 52Q56 63 154 110Q220 76 269 68V143H0" fill="#598f70" />
              <path d="M0 136Q107 75 269 105V143H0" fill="#b5dc89" />
              <path
                d="M51 143Q69 122 143 111Q162 108 142 96Q199 108 144 118Q111 125 101 143"
                fill="#fff9dc"
              />
              <path
                d="M4 67 19 48 15 59 27 75 22 75 33 97H6L9 112H0M0 94 53 132 77 143H0M176 143Q214 115 269 88V143"
                fill="#28573e"
              />
              <path
                id="hero-phone-pine"
                fill="#28573e"
                d="M0 0-9 20H-5L-13 35H-7L-16 50H16L7 35H13L5 20H9Z"
                transform="translate(240 62)"
              />
              <use href="#hero-phone-pine" x="-24" y="24" />
              <use href="#hero-phone-pine" x="22" y="-15" />
              <use href="#hero-phone-pine" x="-196" y="28" />
            </g>
          </defs>
          <g transform="rotate(-13 142 244)">
            <rect x="78" y="112" width="153" height="280" rx="29" fill="#81ad7b" />
            <rect x="70" y="112" width="153" height="280" rx="29" fill="#fffff9" />
            <path d="M132 128h29" strokeWidth="8" />
            <use href="#hero-phone-view" transform="translate(82 147) scale(.48 .55)" />
            <path d="M88 244h64" strokeWidth="9" />
            <path d="M88 262h113m-113 15h93" strokeWidth="7" stroke="#b3c7ac" />
            <path d="M69 176v18m0 11v17" />
          </g>
        </svg>
      </div>

      {/* Layer 4: Kubi mascot peeking out (swaps expression + bounces on click) */}
      <div
        key={`kubi-${burstTick}`}
        className={
          burstTick > 0 ? "pocket-kubi-wrap is-burst" : "pocket-kubi-wrap"
        }
        aria-hidden="true"
      >
        <Kubi
          name={activeKubi}
          width={400}
          height={400}
          className="kubi"
          priority
        />
      </div>

      {/* Layer 5: Pocket Green stars & comic pop lines */}
      <div
        key={`sparks-${burstTick}`}
        className={
          burstTick > 0
            ? "pocket-layer pocket-sparks is-burst"
            : "pocket-layer pocket-sparks"
        }
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 620 510"
          fill="none"
          stroke="#203f30"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path
            className="spark-lines"
            d="m64 120-20-11m35-8-9-24m453 21 11-24m7 36 22-17m-12 35 22-5"
            strokeWidth="6"
          />
          <path
            className="spark-stars"
            d="M127 12Q127 35 106 37Q126 38 127 61Q130 39 148 37Q129 34 127 12ZM22 320Q23 337 7 338Q22 340 22 357Q24 341 38 338Q23 336 22 320ZM576 372Q578 395 557 397Q576 399 576 422Q579 400 598 397Q579 394 576 372Z"
            fill="#c5f3aa"
            strokeWidth="4"
          />
        </svg>
      </div>

      {/* Layer 6: Front stitched pocket + saku. wordmark */}
      <div className="pocket-layer pocket-front-wrap" aria-hidden="true">
        <Image
          className="pocket-front"
          src="/pocket.svg"
          width={620}
          height={510}
          alt=""
          preload
          fetchPriority="high"
        />
        <Image
          className="label"
          src="/wordmark.svg"
          width={250}
          height={72}
          alt=""
          preload
          fetchPriority="high"
        />
      </div>
    </button>
  );
}
