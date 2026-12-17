"use client";

import { useEffect } from "react";

export function ScrollChoreography() {
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    if (!nodes.length) return;

    const revealAll = () => {
      for (const node of nodes) {
        node.dataset.revealState = "in";
      }
    };

    if (motionQuery.matches || typeof IntersectionObserver === "undefined") {
      revealAll();
      return;
    }

    const viewportCutoff = window.innerHeight * 0.94;
    const pending: HTMLElement[] = [];

    for (const node of nodes) {
      const rect = node.getBoundingClientRect();
      if (rect.top <= viewportCutoff) {
        node.dataset.revealState = "in";
      } else {
        node.dataset.revealState = "wait";
        pending.push(node);
      }
    }

    if (!pending.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting && entry.boundingClientRect.top > window.innerHeight) {
            continue;
          }
          const target = entry.target as HTMLElement;
          target.dataset.revealState = "in";
          observer.unobserve(target);
        }
      },
      {
        threshold: 0.02,
        rootMargin: "0px 0px -4% 0px",
      },
    );

    for (const node of pending) {
      observer.observe(node);
    }

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        observer.disconnect();
        revealAll();
      }
    };
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      observer.disconnect();
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return null;
}
