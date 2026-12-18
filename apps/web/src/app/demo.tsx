"use client";

import { type CSSProperties, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, RotateCcw } from "lucide-react";
import { copy, type DemoChapterCopy, type Locale } from "./i18n";

const DURATION = 20;

const chapterMarks: Record<
  DemoChapterCopy["id"],
  { start: number; end: number; stillTime: number }
> = {
  open: { start: 0, end: 4.5, stillTime: 1.8 },
  presets: { start: 4.5, end: 9.8, stillTime: 8.6 },
  custom: { start: 9.8, end: 14.8, stillTime: 14.1 },
  capture: { start: 14.8, end: DURATION, stillTime: 18.8 },
};

const orderedIds: readonly DemoChapterCopy["id"][] = [
  "open",
  "presets",
  "custom",
  "capture",
];

function getChapterIndex(time: number): number {
  for (let i = orderedIds.length - 1; i >= 0; i -= 1) {
    if (time >= chapterMarks[orderedIds[i]].start - 0.08) {
      return i;
    }
  }
  return 0;
}

export function Demo({ locale = "en" }: { locale?: Locale }) {
  const t = copy[locale].home.demo;
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const userPausedRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const captionId = useId();

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(DURATION);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [mediaError, setMediaError] = useState(false);

  const activeIndex = getChapterIndex(currentTime);
  const activeChapter = t.chapters[activeIndex] ?? t.chapters[0];
  const activeMark = chapterMarks[activeChapter.id];
  const activeEnd =
    activeIndex === orderedIds.length - 1 ? Math.max(duration, activeMark.start + 1) : activeMark.end;
  const activeSpan = Math.max(0.1, activeEnd - activeMark.start);
  const rawProgress = (currentTime - activeMark.start) / activeSpan;
  const activeProgress = reducedMotion
    ? 1
    : Math.max(0.08, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 0.08));

  useEffect(() => {
    const video = videoRef.current;
    const stage = stageRef.current;
    if (!video || !stage) return;

    // The browser can exhaust the sources before React attaches the error handlers.
    const mediaCheck = requestAnimationFrame(() => {
      if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
        setMediaError(true);
      }
    });
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncMotion = (prefersReduced: boolean) => {
      reducedMotionRef.current = prefersReduced;
      setReducedMotion(prefersReduced);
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

    observer.observe(stage);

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
    setCurrentTime(0);
    void video.play().catch(() => {
      setPlaying(false);
    });
  };

  const jumpToChapter = (
    id: DemoChapterCopy["id"],
    buttonEl: HTMLButtonElement,
  ) => {
    const video = videoRef.current;
    const mark = chapterMarks[id];
    const target = reducedMotionRef.current || userPausedRef.current ? mark.stillTime : mark.start;
    setCurrentTime(target);
    buttonEl.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (!video || mediaError) return;
    video.currentTime = target;
    if (!reducedMotionRef.current && !userPausedRef.current && video.paused) {
      void video.play().catch(() => {
        setPlaying(false);
      });
    }
  };

  return (
    <section className="section demo-section" id="demo" aria-labelledby="demo-heading">
      <div className="wrap">
        <div className="section-intro demo-intro" data-reveal="up">
          <h2 id="demo-heading">{t.heading}</h2>
          <p>{t.lead}</p>
        </div>

        <div
          className="demo-mat"
          ref={stageRef}
          data-reveal="scale"
          style={{ "--reveal-delay": "90ms" } as CSSProperties}
        >
          <div className="demo-tabs" role="group" aria-label={t.chaptersAria}>
            {t.chapters.map((chapter, index) => {
              const active = index === activeIndex;
              const style = active
                ? ({ "--demo-progress": activeProgress } as CSSProperties)
                : undefined;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  className="demo-tab"
                  aria-current={active ? "step" : undefined}
                  disabled={mediaError}
                  style={style}
                  onClick={(event) => jumpToChapter(chapter.id, event.currentTarget)}
                >
                  <span className="demo-tab-index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="demo-tab-label">{chapter.label}</span>
                </button>
              );
            })}
          </div>

          <div className="demo-viewport">
            {mediaError ? (
              <div className="demo-fallback">
                <Image
                  src="/demo-poster.png"
                  alt={t.posterAlt}
                  width={1280}
                  height={800}
                  unoptimized
                />
                <p role="status">{t.fallbackMessage}</p>
              </div>
            ) : (
              <video
                ref={videoRef}
                width={1280}
                height={800}
                poster="/demo-poster.png"
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={t.videoAria}
                aria-describedby={captionId}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onLoadedMetadata={(event) => {
                  if (Number.isFinite(event.currentTarget.duration)) {
                    setDuration(event.currentTarget.duration);
                  }
                }}
                onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
                onError={() => setMediaError(true)}
              >
                <source src="/saku-demo.mp4" type="video/mp4" />
                <source src="/saku-demo.webm" type="video/webm" onError={() => setMediaError(true)} />
              </video>
            )}
          </div>

          <div className="demo-bar">
            <div className="demo-caption" id={captionId}>
              <p className="demo-caption-text">{activeChapter.description}</p>
              <p className="demo-caption-note">
                {reducedMotion && !playing ? t.reducedMotionHint : t.recordedNote}
              </p>
            </div>

            <div className="demo-actions">
              <button
                type="button"
                className="demo-control-btn"
                disabled={mediaError}
                aria-label={playing ? t.pauseAria : t.playAria}
                onClick={togglePlayback}
              >
                {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                <span>{playing ? t.pauseLabel : t.playLabel}</span>
              </button>
              <button
                type="button"
                className="demo-icon-btn"
                disabled={mediaError}
                aria-label={t.replayLabel}
                title={t.replayLabel}
                onClick={replay}
              >
                <RotateCcw aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
