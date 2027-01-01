import React from "react";

/**
 * SkinOrb — a pure-CSS 3D liquid glass centrepiece.
 * Zero raster images, zero WebGL: layered gradients, CSS 3D rings and
 * pointer-driven parallax (via the root --px/--py custom properties).
 */
export function SkinOrb({
  size = 200,
  className = "",
  labels = true,
}: {
  size?: number;
  className?: string;
  labels?: boolean;
}) {
  return (
    <div
      className={`skin-orb ${className}`}
      style={{ "--orb-size": `${size}px` } as React.CSSProperties}
      aria-hidden="true"
    >
      <span className="skin-orb__halo" />
      <div className="skin-orb__scene">
        <div className="skin-orb__float">
          <div className="skin-orb__sphere">
            <span className="skin-orb__liquid" />
            <span className="skin-orb__core" />
            <span className="skin-orb__gloss" />
            <span className="skin-orb__rim" />
            <span className="skin-orb__glint" />
          </div>
          <div className="skin-orb__ring skin-orb__ring--1">
            <span className="skin-orb__bead" />
          </div>
          <div className="skin-orb__ring skin-orb__ring--2">
            <span className="skin-orb__bead" />
          </div>
          <div className="skin-orb__ring skin-orb__ring--3" />
          {labels && (
            <>
              <span className="skin-orb__chip skin-orb__chip--a">
                <i /> Glow
              </span>
              <span className="skin-orb__chip skin-orb__chip--b">
                <i /> Calm
              </span>
              <span className="skin-orb__chip skin-orb__chip--c">
                <i /> Tone
              </span>
            </>
          )}
        </div>
      </div>
      <span className="skin-orb__shadow" />
    </div>
  );
}

export default SkinOrb;
