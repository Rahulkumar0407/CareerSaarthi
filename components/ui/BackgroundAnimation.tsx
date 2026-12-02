import React from "react";

/**
 * Static page ground. Previously an animated mesh with blurred colour blobs;
 * it is kept as a plain, token-based dot field so legacy imports still render
 * something calm and on-system.
 */
const BackgroundAnimation = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background"
    >
      <div
        className="map-ground absolute inset-0 opacity-60"
        style={{
          maskImage:
            "radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent)",
        }}
      />
    </div>
  );
};

export default BackgroundAnimation;
