"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Types a request into the app window once it is on screen, then marks the
 * window as answered so its rows can fill in. Reduced motion shows the full
 * request and the answered state straight away.
 */
export function CommandTyper({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [length, setLength] = useState(text.length);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const element = ref.current;
    const windowEl = element?.closest<HTMLElement>(".uc-window");
    if (!element || !windowEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      windowEl.dataset.state = "answered";
      return;
    }

    windowEl.dataset.state = "typing";
    setLength(0);
    setTyping(true);
    let interval: number | undefined;
    let timer: number | undefined;
    let typed = 0;

    const begin = () => {
      interval = window.setInterval(() => {
        typed += 1;
        setLength(typed);
        if (typed >= text.length) {
          window.clearInterval(interval);
          setTyping(false);
          timer = window.setTimeout(() => {
            windowEl.dataset.state = "answered";
          }, 260);
        }
      }, 26);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(begin, 700);
      },
      { threshold: 0.4 },
    );
    observer.observe(windowEl);
    return () => {
      observer.disconnect();
      if (interval !== undefined) window.clearInterval(interval);
      if (timer !== undefined) window.clearTimeout(timer);
      windowEl.dataset.state = "answered";
    };
  }, [text]);

  return (
    <span className="uc-command-text" ref={ref} aria-label={text}>
      <span aria-hidden="true">{text.slice(0, length)}</span>
      {typing && <i className="uc-caret" aria-hidden="true" />}
    </span>
  );
}
