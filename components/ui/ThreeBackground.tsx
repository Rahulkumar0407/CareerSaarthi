import React from "react";

/**
 * Static page ground. The three.js starfield is intentionally gone; the
 * component keeps its default export so older imports still compile and now
 * renders a low-contrast contour field built from design tokens.
 */
export default function ThreeBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background"
    >
      <div
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            "repeating-radial-gradient(circle at 50% 0%, color-mix(in oklab, var(--contour) 55%, transparent) 0px, color-mix(in oklab, var(--contour) 55%, transparent) 1px, transparent 1px, transparent 44px)",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 0%, black, transparent)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 0%, black, transparent)",
        }}
      />
    </div>
  );
}
