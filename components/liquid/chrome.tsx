import { LiquidRuntime } from "./runtime";

/**
 * Page-level furniture for the Liquid Glass layer: the drifting colour field
 * that the glass surfaces refract, the SVG lens filter used where the browser
 * can apply one to a backdrop, and the motion runtime.
 */
export function LiquidChrome() {
  return (
    <>
      <div className="lq-aurora" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <svg className="lq-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <filter
          id="lq-refract"
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.006 0.014"
            numOctaves="2"
            seed="11"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="3" result="soft" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="soft"
            scale="34"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <LiquidRuntime />
    </>
  );
}
