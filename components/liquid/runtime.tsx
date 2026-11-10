"use client";

import { useEffect } from "react";
import { handleAnchorClicks, startSmoothScroll } from "./smooth-scroll";

/**
 * Motion runtime for the landing pages.
 *
 * Everything here is progressive enhancement over server-rendered markup:
 * with no JavaScript, or with reduced motion, the page is fully visible and
 * static. The runtime only ever animates `opacity` and the individual
 * transform properties (`translate`, `scale`, `rotate`), which keeps existing
 * `transform` hover rules and keyframes intact and stays on the compositor.
 */

type RevealKind = "up" | "left" | "right" | "scale" | "pop" | "line";

/** What reveals, and how. `scrub` targets are driven by CSS scroll timelines
 *  where the browser supports them, and fall back to a reveal elsewhere. */
const REVEALS: { selector: string; kind: RevealKind; scrub?: boolean }[] = [
  { selector: "[data-rv='line']", kind: "line" },
  { selector: "#images-ads .eyebrow, #images-ads .creative-lede", kind: "up" },
  { selector: ".lq-ov-card", kind: "up" },
  { selector: ".catalog-listings-heading > span, .catalog-listings-heading > p", kind: "up" },
  { selector: ".catalog-flow-source", kind: "left" },
  { selector: ".catalog-flow-bridge", kind: "pop" },
  { selector: ".catalog-flow-listing", kind: "right" },
  { selector: ".connections-copy > p", kind: "up" },
  { selector: ".connection-map", kind: "scale" },
  { selector: ".connection-hub", kind: "pop" },
  { selector: ".connection-channels > span", kind: "pop" },
  { selector: ".customer-proof-heading .mission-copy", kind: "up" },
  { selector: ".customer-proof-card", kind: "up" },
  { selector: ".inventory-heading > p", kind: "up" },
  { selector: ".bulk-ads-visual", kind: "scale" },
  { selector: ".growth-value-heading > p", kind: "up" },
  { selector: ".growth-compare-manual", kind: "left" },
  { selector: ".growth-compare-amplify", kind: "right" },
  { selector: ".growth-compare-side li", kind: "up" },
  { selector: ".growth-funnel-cta", kind: "pop" },
  { selector: ".growth-pricing-intro > p, .growth-pricing-cta", kind: "up" },
  { selector: ".growth-pricing-example", kind: "scale" },
  { selector: ".growth-pricing-equation-item, .growth-pricing-operator, .growth-pricing-outcome > div", kind: "pop" },
  { selector: ".early-access-inner > div:first-child > p", kind: "up" },
  { selector: ".early-access-art-column", kind: "scale" },
  { selector: ".journey-mobile article", kind: "up" },
  { selector: ".journey.sequence", kind: "scale" },
  { selector: ".uc-section-heading .uc-eyebrow, .uc-related-heading .uc-eyebrow, .uc-related-heading .text-link", kind: "up" },
  { selector: ".uc-metric", kind: "up" },
  { selector: ".uc-feature-copy", kind: "up" },
  { selector: ".uc-feature:not(.is-flipped) .uc-visual", kind: "right" },
  { selector: ".uc-feature.is-flipped .uc-visual", kind: "left" },
  { selector: ".uc-steps li", kind: "pop" },
  { selector: ".uc-close-panel", kind: "scale" },
  { selector: ".uc-related-card", kind: "up" },
];

/** Surfaces that carry a pointer-tracked specular highlight. */
const GLASS =
  ".uc-window, .uc-metric, .uc-visual, .uc-related-card, .uc-close-panel, .lq-ov-card, .ps-frame, .ps-steps li, .lq-nav-glass, .button-primary, .nav-cta, .creative-card, .customer-proof-card, .catalog-flow-source, .catalog-flow-listing, .connection-map, .connection-channels > span, .connection-hub, .growth-compare, .growth-pricing-example, .bulk-ads-visual, .journey-mobile article, .lq-dock, .use-case-panel-card, .demo-film-audio-button, .case-detail-card, .case-related-card, .case-workflow";

/** Cards that lean toward the pointer on desktop. */
const TILT = ".lq-ov-card, .customer-proof-card, .uc-related-card";

/** Buttons that follow the pointer by a few pixels on desktop. */
const MAGNETIC = ".button-primary, .nav-cta";

const STAGGER_MS = 70;
const MAX_STAGGER = 7;

export function LiquidRuntime() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const narrow = window.matchMedia("(max-width: 640px)");
    const cleanups: (() => void)[] = [];

    /* ------------------------------------------------ capability flags */
    const scrollTimelines =
      typeof CSS !== "undefined" && CSS.supports("animation-timeline: view()");
    const chromiumDesktop =
      "chrome" in window &&
      !/Mobi|Android/i.test(navigator.userAgent) &&
      fine.matches;
    root.classList.toggle("lq-refract", chromiumDesktop && !reduce.matches);
    cleanups.push(() => root.classList.remove("lq-refract"));

    /* ------------------------------------------------ smooth scrolling */
    cleanups.push(startSmoothScroll());
    cleanups.push(handleAnchorClicks());

    /* ------------------------------------------------ nav scrolled state */
    let scrolled = false;
    let scrollFrame: number | null = null;
    const readScroll = () => {
      scrollFrame = null;
      const next = window.scrollY > 24;
      if (next !== scrolled) {
        scrolled = next;
        root.classList.toggle("lq-scrolled", scrolled);
      }
    };
    const onScroll = () => {
      if (scrollFrame === null) scrollFrame = requestAnimationFrame(readScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    readScroll();
    cleanups.push(() => {
      window.removeEventListener("scroll", onScroll);
      if (scrollFrame !== null) cancelAnimationFrame(scrollFrame);
      root.classList.remove("lq-scrolled");
    });

    /* ------------------------------------------------ scroll reveals */
    const timers: number[] = [];
    let observer: IntersectionObserver | null = null;

    const settle = (el: HTMLElement) => {
      el.classList.remove("lq-armed", "lq-in");
      el.style.removeProperty("--rv-d");
    };

    const reveal = (el: HTMLElement, index: number) => {
      const delay = Math.min(index, MAX_STAGGER) * STAGGER_MS;
      el.style.setProperty("--rv-d", `${delay}ms`);
      el.classList.add("lq-in");
      el.dispatchEvent(new CustomEvent("lq:reveal", { bubbles: true }));
      // Hand the element back to its own hover/press transitions afterwards.
      timers.push(window.setTimeout(() => settle(el), delay + 1300));
    };

    if (!reduce.matches && "IntersectionObserver" in window) {
      const fold = window.innerHeight * 0.92;
      // Anything this close to the end of the page may never cross the
      // reveal line, so it is left visible.
      const tail =
        document.documentElement.scrollHeight - window.innerHeight * 0.2;
      const armed: HTMLElement[] = [];
      for (const { selector, kind, scrub } of REVEALS) {
        if (scrub && scrollTimelines) continue;
        document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
          if (el.classList.contains("lq-armed")) return;
          // Never hide what the visitor can already see.
          const top = el.getBoundingClientRect().top;
          if (top < fold) return;
          if (top + window.scrollY > tail) return;
          if (el.offsetParent === null) return;
          // Cards in a phone swipe rail are driven by the rail itself.
          if (narrow.matches && el.closest("[data-lq-carousel]")) return;
          el.dataset.rvKind = kind;
          el.classList.add("lq-armed");
          armed.push(el);
        });
      }

      observer = new IntersectionObserver(
        (entries) => {
          const entering: HTMLElement[] = [];
          for (const entry of entries) {
            const el = entry.target as HTMLElement;
            if (entry.isIntersecting) {
              entering.push(el);
              observer?.unobserve(el);
            } else if (entry.boundingClientRect.bottom < 0) {
              // Skipped past (anchor jump): show it without ceremony.
              settle(el);
              observer?.unobserve(el);
            }
          }
          entering
            .sort((a, b) => {
              const ra = a.getBoundingClientRect();
              const rb = b.getBoundingClientRect();
              return ra.top - rb.top || ra.left - rb.left;
            })
            .forEach((el, index) => reveal(el, index));
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0 },
      );
      armed.forEach((el) => observer?.observe(el));
    }
    cleanups.push(() => {
      observer?.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      document
        .querySelectorAll<HTMLElement>(".lq-armed")
        .forEach((el) => settle(el));
    });

    /* ------------------------------------------------ count-up figures */
    const countFrames = new Set<number>();
    if (!reduce.matches && "IntersectionObserver" in window) {
      const counters = [
        ...document.querySelectorAll<HTMLElement>("[data-count]"),
      ].filter((el) => el.getBoundingClientRect().top > window.innerHeight);
      const countObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const el = entry.target as HTMLElement;
            countObserver.unobserve(el);
            const final = el.textContent ?? "";
            const target = Number(final.replace(/[^0-9.]/g, ""));
            if (!Number.isFinite(target) || target === 0) continue;
            const prefix = final.match(/^[^0-9]*/)?.[0] ?? "";
            const suffix = final.match(/[^0-9.,]*$/)?.[0] ?? "";
            const commas = final.includes(",");
            const start = performance.now();
            const duration = 1300;
            const tick = (now: number) => {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 4);
              el.textContent =
                t >= 1
                  ? final
                  : prefix +
                    (commas
                      ? Math.round(target * eased).toLocaleString("en-US")
                      : String(Math.round(target * eased))) +
                    suffix;
              if (t < 1) {
                const frame = requestAnimationFrame(tick);
                countFrames.add(frame);
              }
            };
            countFrames.add(requestAnimationFrame(tick));
            el.dataset.countFinal = final;
          }
        },
        { threshold: 0.6 },
      );
      counters.forEach((el) => countObserver.observe(el));
      cleanups.push(() => {
        countObserver.disconnect();
        countFrames.forEach((frame) => cancelAnimationFrame(frame));
        document
          .querySelectorAll<HTMLElement>("[data-count-final]")
          .forEach((el) => {
            el.textContent = el.dataset.countFinal ?? el.textContent;
            delete el.dataset.countFinal;
          });
      });
    }

    /* ------------------------------------------------ pointer: specular, tilt, magnet */
    let pointerFrame: number | null = null;
    let lastEvent: PointerEvent | null = null;
    let litGlass: HTMLElement | null = null;
    let tilted: HTMLElement | null = null;
    let pulled: HTMLElement | null = null;

    const releaseTilt = () => {
      if (!tilted) return;
      tilted.style.removeProperty("--lq-rx");
      tilted.style.removeProperty("--lq-ry");
      tilted = null;
    };
    const releasePull = () => {
      if (!pulled) return;
      pulled.style.removeProperty("--lq-tx");
      pulled.style.removeProperty("--lq-ty");
      pulled = null;
    };
    const releaseGlass = () => {
      if (!litGlass) return;
      litGlass.style.setProperty("--lq-spec", "0");
      litGlass = null;
    };

    const applyPointer = () => {
      pointerFrame = null;
      const event = lastEvent;
      if (!event) return;
      const target = event.target as Element | null;
      if (!target || !("closest" in target)) return;

      const glass = target.closest<HTMLElement>(GLASS);
      if (glass !== litGlass) releaseGlass();
      if (glass) {
        const rect = glass.getBoundingClientRect();
        glass.style.setProperty("--lq-mx", `${event.clientX - rect.left}px`);
        glass.style.setProperty("--lq-my", `${event.clientY - rect.top}px`);
        glass.style.setProperty("--lq-spec", "1");
        litGlass = glass;
      }

      if (!fine.matches || reduce.matches) return;

      const card = target.closest<HTMLElement>(TILT);
      if (card !== tilted) releaseTilt();
      if (card) {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--lq-rx", `${(-py * 5).toFixed(2)}deg`);
        card.style.setProperty("--lq-ry", `${(px * 6).toFixed(2)}deg`);
        tilted = card;
      }

      const button = target.closest<HTMLElement>(MAGNETIC);
      if (button !== pulled) releasePull();
      if (button) {
        const rect = button.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        button.style.setProperty("--lq-tx", `${(dx * 0.18).toFixed(1)}px`);
        button.style.setProperty("--lq-ty", `${(dy * 0.28).toFixed(1)}px`);
        pulled = button;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      lastEvent = event;
      if (pointerFrame === null) pointerFrame = requestAnimationFrame(applyPointer);
    };
    const onPointerLeave = () => {
      releaseGlass();
      releaseTilt();
      releasePull();
    };
    // Touch: a brief flash of light where the finger lands.
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      const target = event.target as Element | null;
      const glass = target?.closest?.<HTMLElement>(GLASS);
      if (!glass) return;
      const rect = glass.getBoundingClientRect();
      glass.style.setProperty("--lq-mx", `${event.clientX - rect.left}px`);
      glass.style.setProperty("--lq-my", `${event.clientY - rect.top}px`);
      glass.style.setProperty("--lq-spec", "1");
      timers.push(
        window.setTimeout(() => glass.style.setProperty("--lq-spec", "0"), 420),
      );
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    cleanups.push(() => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerdown", onPointerDown);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      if (pointerFrame !== null) cancelAnimationFrame(pointerFrame);
      onPointerLeave();
    });

    /* ------------------------------------------------ swipe carousels (phones) */
    document
      .querySelectorAll<HTMLElement>("[data-lq-carousel]")
      .forEach((track) => {
        const slides = [...track.children] as HTMLElement[];
        if (slides.length < 2) return;
        const dots = document.createElement("div");
        dots.className = "lq-dots";
        dots.setAttribute("aria-hidden", "true");
        slides.forEach(() => dots.appendChild(document.createElement("i")));
        track.insertAdjacentElement("afterend", dots);

        let frame: number | null = null;
        let current = -1;
        const update = () => {
          frame = null;
          const center = track.scrollLeft + track.clientWidth / 2;
          let best = 0;
          let bestDistance = Infinity;
          slides.forEach((slide, index) => {
            const distance = Math.abs(
              slide.offsetLeft + slide.offsetWidth / 2 - center,
            );
            if (distance < bestDistance) {
              bestDistance = distance;
              best = index;
            }
          });
          if (best === current) return;
          current = best;
          [...dots.children].forEach((dot, index) =>
            dot.classList.toggle("is-active", index === best),
          );
        };
        const schedule = () => {
          if (frame === null) frame = requestAnimationFrame(update);
        };
        track.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        schedule();
        cleanups.push(() => {
          track.removeEventListener("scroll", schedule);
          window.removeEventListener("resize", schedule);
          if (frame !== null) cancelAnimationFrame(frame);
          dots.remove();
        });
      });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}
