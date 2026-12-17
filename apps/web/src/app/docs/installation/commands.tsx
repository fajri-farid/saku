"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, Check } from "lucide-react";
import { copy as siteCopy, type Locale } from "../../i18n";

export function Commands({ text, locale = "en" }: { text: string; locale?: Locale }) {
  const t = siteCopy[locale].commands;
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    if (timerRef.current) clearTimeout(timerRef.current);
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
      timerRef.current = setTimeout(() => setState("idle"), 2500);
    } catch {
      setState("failed");
    }
  }

  const statusText =
    state === "copied" ? t.copied : state === "failed" ? t.manualFallback : "";

  return (
    <div className="commands">
      <div className="commands-bar">
        <span className="commands-label" aria-hidden="true">{t.terminalLabel}</span>
        <span className="commands-status" role="status">{statusText}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={state === "copied" ? t.copiedAria : t.copyAria}
        >
          {state === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          <span>{state === "copied" ? t.copied : t.copy}</span>
        </button>
      </div>
      <div className="commands-scroll" role="region" aria-label={t.regionAria} tabIndex={0}>
        <pre><code>{text}</code></pre>
      </div>
    </div>
  );
}
