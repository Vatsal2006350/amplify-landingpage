"use client";

import { useEffect, useRef, useState } from "react";

const items = [
  { id: "images-ads", label: "Ads", name: "Images & ads" },
  { id: "listings", label: "Listings", name: "Listings" },
  { id: "inventory", label: "Sales", name: "Sales & inventory" },
  { id: "pricing", label: "Pricing", name: "Pricing" },
];

/**
 * Phone-only section dock. A glass capsule that floats above the bottom edge
 * once the hero has scrolled away, with a pill that slides to the section in
 * view. It is hidden on wider screens, where the top navigation carries the
 * same links.
 */
export function MobileDock() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(-1);
  const [visible, setVisible] = useState(false);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useEffect(() => {
    const sections = items.map((item) => document.getElementById(item.id));
    const footer = document.querySelector<HTMLElement>(".simple-footer");
    let frame: number | null = null;

    const update = () => {
      frame = null;
      const viewport = window.innerHeight;
      const line = viewport * 0.5;
      let current = -1;
      sections.forEach((section, index) => {
        if (section && section.getBoundingClientRect().top <= line) current = index;
      });
      const first = sections[0]?.getBoundingClientRect().top ?? Infinity;
      const footerTop = footer?.getBoundingClientRect().top ?? Infinity;
      setActive(current);
      setVisible(first < viewport * 0.9 && footerTop > viewport - 24);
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
      const link = dock.querySelectorAll<HTMLElement>("a")[active];
      setPill(link ? { x: link.offsetLeft, w: link.offsetWidth } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active, visible]);

  return (
    <nav
      ref={ref}
      className={`lq-dock${visible ? " is-visible" : ""}`}
      aria-label="Page sections"
      inert={!visible}
    >
      <span
        className="lq-dock-pill"
        aria-hidden="true"
        style={
          pill
            ? { opacity: 1, width: pill.w, translate: `${pill.x}px 0` }
            : { opacity: 0 }
        }
      />
      {items.map((item, index) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          aria-label={item.name}
          aria-current={active === index ? "true" : undefined}
          className={active === index ? "is-active" : undefined}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
