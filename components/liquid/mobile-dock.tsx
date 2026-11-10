"use client";

import { useEffect, useRef, useState } from "react";
import { USE_CASE_LINKS } from "./use-case-links";

const sections = [
  { id: "images-ads", label: "Ads", name: "Images & ads" },
  { id: "listings", label: "Listings", name: "Listings" },
  { id: "inventory", label: "Sales", name: "Sales & inventory" },
  { id: "pricing", label: "Pricing", name: "Pricing" },
];

/**
 * Phone and small-tablet navigation: a floating Liquid Glass dock at the
 * bottom edge, within thumb reach. Section links glide to their section (or
 * open the home page at it), a pill slides to the section in view, and "Use
 * cases" opens a glass sheet above the dock. Hidden on wider screens, where
 * the top bar carries the same links.
 */
export function MobileDock() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const [onPage, setOnPage] = useState<boolean[]>(() => sections.map(() => false));
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useEffect(() => {
    const targets = sections.map((item) => document.getElementById(item.id));
    setOnPage(targets.map(Boolean));
    let frame: number | null = null;

    const update = () => {
      frame = null;
      const line = window.innerHeight * 0.5;
      let current = -1;
      targets.forEach((section, index) => {
        if (section && section.getBoundingClientRect().top <= line) current = index;
      });
      setActive(current);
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
    };
  }, []);

  useEffect(() => {
    const dock = ref.current;
    if (!dock) return;
    const measure = () => {
      const target = open
        ? dock.querySelector<HTMLElement>(".lq-dock-more")
        : dock.querySelectorAll<HTMLElement>(".lq-dock-link")[active];
      setPill(target ? { x: target.offsetLeft, w: target.offsetWidth } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active, open]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const scroll = () => setOpen(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("scroll", scroll, { passive: true, once: true });
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("scroll", scroll);
    };
  }, [open]);

  return (
    <nav ref={ref} className={`lq-dock${open ? " is-open" : ""}`} aria-label="Page sections">
      <div className="lq-dock-sheet" id="lq-dock-sheet" inert={!open}>
        {USE_CASE_LINKS.map(({ label, href, description }) => (
          <a key={href} href={href}>
            <strong>{label}</strong>
            <small>{description}</small>
          </a>
        ))}
      </div>
      <span
        className="lq-dock-pill"
        aria-hidden="true"
        style={pill ? { opacity: 1, width: pill.w, translate: `${pill.x}px 0` } : { opacity: 0 }}
      />
      {sections.map((item, index) => (
        <a
          key={item.id}
          className={`lq-dock-link${active === index && !open ? " is-active" : ""}`}
          href={onPage[index] ? `#${item.id}` : `/#${item.id}`}
          aria-label={item.name}
          aria-current={active === index ? "true" : undefined}
        >
          {item.label}
        </a>
      ))}
      <button
        type="button"
        className={`lq-dock-more${open ? " is-active" : ""}`}
        aria-expanded={open}
        aria-controls="lq-dock-sheet"
        onClick={() => setOpen((value) => !value)}
      >
        {"Use cases"}
        <span aria-hidden="true">▴</span>
      </button>
    </nav>
  );
}
