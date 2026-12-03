"use client";

import { useEffect, useRef } from "react";

/**
 * The site entrance (globals.css `.se-entrance`): drawn from the first paint, it holds the page behind the SideKick logo
 * until the page is really there (document loaded, fonts ready, every above-the-fold image decoded), showing real
 * progress, then the logo lifts away and two halves part onto the page. One full page load = one entrance; client
 * navigations never show it again. Capped so a slow image can never hold the page hostage, and still for reduced motion.
 */
const MAX_WAIT_MS = 6500;
const MIN_FIRST_VISIT_MS = 900;

export const SITE_READY = "sidekick:ready";

export function SiteEntrance() {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    const html = document.documentElement;
    if (!el || html.dataset.ready === "true") return;
    const started = performance.now();
    let firstVisit = true;
    try {
      firstVisit = !sessionStorage.getItem("se-seen");
      sessionStorage.setItem("se-seen", "1");
    } catch {
      /* storage is optional */
    }

    // Every image on the first screen (lazy ones there load at once too) and eager ones just below it.
    const images = Array.from(document.images).filter((img) => {
      const r = img.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return false;
      return r.top < innerHeight && r.bottom > 0 ? true : img.loading !== "lazy" && r.top < innerHeight * 1.5;
    });
    const total = images.length + 2; // + document load + fonts
    let done = 0;
    let shown = 0;
    const paint = () => { if (bar.current) bar.current.style.transform = `scaleX(${shown})`; };
    const tick = () => {
      done += 1;
      shown = Math.max(shown, Math.min(1, done / total));
      paint();
    };
    const imageReady = (img: HTMLImageElement) =>
      (img.complete && img.naturalWidth > 0 ? img.decode().catch(() => undefined) : new Promise<void>((res) => {
        img.addEventListener("load", () => res(), { once: true });
        img.addEventListener("error", () => res(), { once: true });
      }).then(() => img.decode().catch(() => undefined))).then(tick);
    const loaded = (document.readyState === "complete" ? Promise.resolve() : new Promise<void>((res) => addEventListener("load", () => res(), { once: true }))).then(tick);
    const fonts = (document.fonts?.ready ?? Promise.resolve()).then(tick);

    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      shown = 1;
      paint();
      const wait = Math.max(0, (firstVisit ? MIN_FIRST_VISIT_MS : 250) - (performance.now() - started));
      setTimeout(() => {
        el.dataset.state = "open";
        html.dataset.ready = "true";
        window.dispatchEvent(new Event(SITE_READY));
      }, wait);
    };
    const cap = setTimeout(open, MAX_WAIT_MS);
    Promise.all([loaded, fonts, ...images.map(imageReady)]).then(open);

    const finish = (e: AnimationEvent) => {
      if (e.target === el && e.animationName === "se-gone") el.dataset.state = "done";
    };
    el.addEventListener("animationend", finish);
    return () => {
      clearTimeout(cap);
      el.removeEventListener("animationend", finish);
    };
  }, []);

  return (
    <div ref={root} className="se-entrance" data-state="loading" aria-hidden="true">
      <span className="se-door se-door-left" />
      <span className="se-door se-door-right" />
      <span className="se-center">
        <span className="se-mark">
          {/* eslint-disable-next-line @next/next/no-img-element -- must paint before hydration, with no image pipeline */}
          <img src="/brand/sidekick-crm-logo-splash.webp" alt="" width={480} height={182} fetchPriority="high" decoding="sync" />
        </span>
        <span className="se-track">
          {/* CSS creep from the first paint (before any script), real progress drawn over it once scripts run. */}
          <span className="se-bar se-creep" />
          <span ref={bar} className="se-bar" />
        </span>
      </span>
      <noscript>
        <style>{`.se-entrance{display:none}`}</style>
      </noscript>
    </div>
  );
}
