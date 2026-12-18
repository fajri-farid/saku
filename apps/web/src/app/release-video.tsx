"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, RotateCcw } from "lucide-react";
import { copy, type Locale } from "./i18n";

export interface ReleaseVideoProps {
  locale: Locale;
  version: string;
  mp4: string;
  webm: string;
  poster: string;
  ariaLabel: string;
  posterAlt: string;
  caption: string;
  lazy?: boolean;
}

export function ReleaseVideo({
  locale,
  version,
  mp4,
  webm,
  poster,
  ariaLabel,
  posterAlt,
  caption,
  lazy = false,
}: ReleaseVideoProps) {
  const demoCopy = copy[locale].home.demo;
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const userPausedRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const captionId = useId();

  const [playing, setPlaying] = useState(false);
  const [mediaError, setMediaError] = useState(false);

  const playAria = `${demoCopy.playAria} (${version})`;
  const pauseAria = `${demoCopy.pauseAria} (${version})`;
  const replayAria = `${demoCopy.replayLabel} (${version})`;
  const lazyAttr = lazy ? ({ loading: "lazy" } as Record<string, string>) : undefined;

  useEffect(() => {
    const video = videoRef.current;
    const frame = frameRef.current;
    if (!video || !frame) return;

    // The browser can exhaust the sources before React attaches the error handlers.
    const mediaCheck = requestAnimationFrame(() => {
      if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
        setMediaError(true);
      }
    });
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncMotion = (prefersReduced: boolean) => {
      reducedMotionRef.current = prefersReduced;
      if (prefersReduced && !video.paused) {
        video.pause();
      }
    };

    syncMotion(motionQuery.matches);

    const handleMotionChange = (event: MediaQueryListEvent) => {
      syncMotion(event.matches);
    };
    motionQuery.addEventListener("change", handleMotionChange);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!reducedMotionRef.current && !userPausedRef.current) {
            void video.play().catch(() => {
              setPlaying(false);
            });
          }
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(frame);

    return () => {
      cancelAnimationFrame(mediaCheck);
      observer.disconnect();
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video || mediaError) return;
    if (video.paused) {
      userPausedRef.current = false;
      void video.play().catch(() => {
        setPlaying(false);
      });
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  };

  const replay = () => {
    const video = videoRef.current;
    if (!video || mediaError) return;
    userPausedRef.current = false;
    video.currentTime = 0;
    void video.play().catch(() => {
      setPlaying(false);
    });
  };

  return (
    <figure className="release-figure">
      <div className="release-figure-frame" ref={frameRef}>
        <div className="release-video-viewport">
          {mediaError ? (
            <div className="demo-fallback">
              <Image
                src={poster}
                alt={posterAlt}
                width={1280}
                height={800}
                unoptimized
              />
              <p role="status">{demoCopy.fallbackMessage}</p>
            </div>
          ) : (
            <video
              ref={videoRef}
              width={1280}
              height={800}
              poster={poster}
              muted
              loop
              playsInline
              preload="metadata"
              aria-label={ariaLabel}
              aria-describedby={captionId}
              {...lazyAttr}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onError={() => setMediaError(true)}
            >
              <source src={mp4} type="video/mp4" />
              <source src={webm} type="video/webm" onError={() => setMediaError(true)} />
            </video>
          )}
        </div>

        <div className="release-figure-bar">
          <figcaption id={captionId} className="release-figure-caption">
            {caption}
          </figcaption>

          <div className="demo-actions">
            <button
              type="button"
              className="demo-control-btn"
              disabled={mediaError}
              aria-label={playing ? pauseAria : playAria}
              onClick={togglePlayback}
            >
              {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              <span>{playing ? demoCopy.pauseLabel : demoCopy.playLabel}</span>
            </button>
            <button
              type="button"
              className="demo-icon-btn"
              disabled={mediaError}
              aria-label={replayAria}
              onClick={replay}
            >
              <RotateCcw aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </figure>
  );
}
