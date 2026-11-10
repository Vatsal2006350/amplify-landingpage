"use client";

import { useEffect, useRef, useState } from "react";

const NUDGE_KEY = "amplify-film-audio-nudge-seen-v2";

export function DemoFilmPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [showNudge, setShowNudge] = useState(false);

  useEffect(() => {
    const player = videoRef.current?.closest(".demo-film-player");
    const video = videoRef.current;
    if (!player || !video) return;

    let timeout: number | undefined;
    let nudgeSeen = window.sessionStorage.getItem(NUDGE_KEY) === "1";
    // Wait for a real scroll before starting, so the visitor sees the film
    // from its first frame rather than mid-way through.
    let hasScrolled = window.scrollY > 40;
    let started = false;
    let ratio = 0;

    const start = () => {
      if (!hasScrolled || ratio < 0.6 || !video.paused) return;
      if (!started) {
        started = true;
        video.currentTime = 0;
      }
      void video.play().catch(() => undefined);
      if (!nudgeSeen) {
        nudgeSeen = true;
        window.sessionStorage.setItem(NUDGE_KEY, "1");
        setShowNudge(true);
        timeout = window.setTimeout(() => setShowNudge(false), 5500);
      }
    };

    const onScroll = () => {
      if (window.scrollY <= 8) return;
      hasScrolled = true;
      window.removeEventListener("scroll", onScroll);
      start();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const observer = new IntersectionObserver(
      ([entry]) => {
        ratio = entry.intersectionRatio;
        if (ratio >= 0.6) start();
        else if (ratio < 0.25 && !video.paused) video.pause();
      },
      { threshold: [0, 0.25, 0.6, 0.85] },
    );

    observer.observe(player);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (timeout !== undefined) window.clearTimeout(timeout);
    };
  }, []);

  function toggleAudio() {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setMuted(video.muted);
    setShowNudge(false);
    if (video.paused) void video.play().catch(() => undefined);
  }

  return (
    <>
      <video
        ref={videoRef}
        src="/amplify-demo.mp4"
        poster="/amplify-demo-poster.jpg"
        muted
        loop
        playsInline
        controls
        preload="metadata"
        aria-label="Amplify product demo showing how product files become coordinated listings, ads, and sales decisions"
      />
      <div className={`demo-film-audio ${showNudge ? "is-nudging" : ""}`}>
        <span className="demo-film-audio-nudge" aria-hidden="true">
          Tap to hear the walkthrough
        </span>
        <button
          type="button"
          className="demo-film-audio-button"
          onClick={toggleAudio}
          aria-label={muted ? "Turn video sound on" : "Mute video sound"}
          aria-pressed={!muted}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {muted ? (
              <>
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                <path d="m17 9 4 6m0-6-4 6" />
              </>
            ) : (
              <>
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13" />
              </>
            )}
          </svg>
          {muted ? "Turn sound on" : "Mute sound"}
        </button>
      </div>
    </>
  );
}
