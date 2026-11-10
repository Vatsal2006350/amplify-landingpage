"use client";

import { useEffect, useRef } from "react";

const steps = [
  "Your original product photo",
  "Prepared product image",
  "Campaign creative variation",
];

const variations = [
  { src: "/images/ads/boot-cafe.jpg", alt: "Campaign variation of the boot in a cafe" },
  { src: "/images/ads/boot-city.jpg", alt: "Campaign variation of the boot on a city street" },
  { src: "/images/ads/boot-trail.jpg", alt: "Campaign variation of the boot on a mountain trail" },
  { src: "/images/ads/boot-studio.jpg", alt: "Campaign variation of the boot in a studio set" },
];

const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** Smooth start and stop for each scroll segment. */
const ease = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

/**
 * One product photo, three moments, driven by the page scroll: the phone
 * snapshot is wiped into a studio image, which then settles back while its
 * campaign variations fan out around it. Without JavaScript, or with reduced
 * motion, the finished arrangement is shown in normal page flow.
 */
export function PhotoStory() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trackEl = track.current;
    const stageEl = stage.current;
    if (!trackEl || !stageEl) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    trackEl.classList.add("is-scrubbed");
    let frame: number | null = null;
    let lastStep = -1;

    const update = () => {
      frame = null;
      const rect = trackEl.getBoundingClientRect();
      const distance = trackEl.offsetHeight - window.innerHeight;
      if (distance <= 0) return;
      const p = clamp(-rect.top / distance);
      const wipe = ease((p - 0.08) / 0.32);
      const fan = ease((p - 0.5) / 0.34);
      stageEl.style.setProperty("--wipe", wipe.toFixed(4));
      stageEl.style.setProperty("--fan", fan.toFixed(4));
      const step = fan > 0.35 ? 2 : wipe > 0.5 ? 1 : 0;
      if (step !== lastStep) {
        lastStep = step;
        stageEl.dataset.step = String(step);
      }
    };
    const schedule = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== null) cancelAnimationFrame(frame);
      trackEl.classList.remove("is-scrubbed");
      stageEl.style.removeProperty("--wipe");
      stageEl.style.removeProperty("--fan");
      delete stageEl.dataset.step;
    };
  }, []);

  return (
    <div className="ps-track" ref={track}>
      <div className="ps-stage" ref={stage} data-step="2">
        <ol className="ps-steps" aria-label="From one product photo to campaign creative">
          {steps.map((label, index) => (
            <li key={label} data-ps-step={index}>
              <span aria-hidden="true">{`0${index + 1}`}</span>
              {label}
            </li>
          ))}
        </ol>

        <div className="ps-visual">
          <div className="ps-orbit" aria-hidden="true" />
          {variations.map((item, index) => (
            <figure className={`ps-card ps-card-${index + 1}`} key={item.src}>
              <img src={item.src} alt={item.alt} loading="lazy" />
            </figure>
          ))}
          <div className="ps-frame">
            <img
              className="ps-before"
              src="/images/products/source-shoe-boot.jpg"
              alt="Your original product photo"
              loading="lazy"
            />
            <div className="ps-after">
              <img
                src="/images/products/customer-shoe-boot.jpg"
                alt="Prepared product image"
                loading="lazy"
              />
            </div>
            <span className="ps-scan" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
