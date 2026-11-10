import Lenis from "lenis";

/**
 * Smooth wheel and trackpad scrolling.
 *
 * Trackpads deliver uneven bursts of small deltas, which makes pinned,
 * scroll-driven scenes stutter. Lenis turns that input into one eased
 * native scroll, so `position: sticky`, scroll timelines and observers keep
 * working. Touch scrolling is left native, and nothing is smoothed for
 * reduced motion or coarse pointers.
 */

let instance: Lenis | null = null;
let frame: number | null = null;

const NAV_OFFSET = -88;

export function getLenis() {
  return instance;
}

/** Scroll to a target with the same easing everywhere. */
export function smoothScrollTo(target: number | string | HTMLElement, offset = NAV_OFFSET) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (instance) {
    instance.scrollTo(target, { offset: typeof target === "number" ? 0 : offset, duration: 1.15 });
    return;
  }
  const top =
    typeof target === "number"
      ? target
      : (typeof target === "string" ? document.querySelector<HTMLElement>(target) : target)
            ?.getBoundingClientRect().top ?? 0;
  window.scrollTo({
    top: typeof target === "number" ? top : top + window.scrollY + offset,
    behavior: reduce ? "auto" : "smooth",
  });
}

export function startSmoothScroll() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (instance || reduce || !fine) return () => undefined;

  instance = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.95,
    smoothWheel: true,
    syncTouch: false,
    anchors: false,
    autoRaf: false,
  });
  document.documentElement.classList.add("lq-smooth");

  const loop = (time: number) => {
    instance?.raf(time);
    frame = requestAnimationFrame(loop);
  };
  frame = requestAnimationFrame(loop);

  return () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    instance?.destroy();
    instance = null;
    document.documentElement.classList.remove("lq-smooth");
  };
}

/** Same-page anchors glide instead of jumping, for every pointer type. */
export function handleAnchorClicks() {
  const onClick = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href*='#']");
    if (!anchor) return;
    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
    if (!url.hash || url.hash === "#") return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    event.preventDefault();
    smoothScrollTo(target);
    history.replaceState(null, "", url.hash);
  };
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
}
