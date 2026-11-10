import type { CSSProperties, ReactNode } from "react";

/**
 * One masked line of a heading. Lines are block-level, so they replace the
 * <br /> a heading would otherwise need. The text stays in normal document
 * flow and is fully visible without JavaScript; the motion runtime only hides
 * a line when it is still below the fold, then lets it rise into place.
 */
export function RvLine({ children }: { children: ReactNode }) {
  return (
    <span className="lq-line" data-rv="line">
      <span className="lq-line-in">{children}</span>
    </span>
  );
}

/**
 * A single masked word for the hero headline. The entrance is a CSS animation
 * that starts with first paint, so it never waits on hydration.
 */
export function RvWord({ children, i }: { children: ReactNode; i: number }) {
  return (
    <span className="lq-word" style={{ "--i": i } as CSSProperties}>
      <span className="lq-word-in">{children}</span>
    </span>
  );
}
