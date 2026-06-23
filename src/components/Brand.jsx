import React from "react";
import markNavy from "../assets/logo-mark.png";
import markWhite from "../assets/logo-mark-white.png";
import fullNavy from "../assets/logo-full.png";
import fullWhite from "../assets/logo-full-white.png";

/* Real Mester Roofing logo assets (processed from the uploaded artwork). */

export function RoofMark({ size = 40, light = false, style }) {
  return (
    <img
      src={light ? markWhite : markNavy}
      width={size} height={size}
      alt="Mester Roofing"
      style={{ width: size, height: size, objectFit: "contain", display: "block", ...style }}
    />
  );
}

export function FullLogo({ height = 34, light = false, style }) {
  return (
    <img
      src={light ? fullWhite : fullNavy}
      alt="Mester Roofing"
      style={{ height, width: "auto", objectFit: "contain", display: "block", ...style }}
    />
  );
}

export function Wordmark({ light = false }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <RoofMark size={30} light={light} />
      <span style={{
        fontFamily: "var(--font-display)", fontWeight: 800,
        letterSpacing: "-0.02em", fontSize: 18, color: light ? "#fff" : "var(--ink)",
      }}>
        Mester<span style={{ color: light ? "var(--on-navy-2)" : "var(--navy-700)" }}>Recruit</span>
      </span>
    </div>
  );
}

// Aliases used across pages
export const LogoMark = RoofMark;
export const LogoFull = FullLogo;
