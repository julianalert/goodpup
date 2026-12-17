import React from "react";
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";
import { TONES } from "./types";

// Fonts are files in public/fonts, so a render needs no network.
export const DISPLAY = "Bricolage Grotesque";
export const BODY = "Onest";
for (const [family, file, weight] of [
  [DISPLAY, "bricolage-grotesque-latin-700-normal.woff2", "700"],
  [DISPLAY, "bricolage-grotesque-latin-800-normal.woff2", "800"],
  [BODY, "onest-latin-600-normal.woff2", "600"],
  [BODY, "onest-latin-700-normal.woff2", "700"],
  [BODY, "onest-latin-800-normal.woff2", "800"],
] as const) {
  loadFont({ family, url: staticFile(`fonts/${file}`), weight });
}

export const C = TONES;
export const SHADOW = "0 4px 0 rgba(0,0,0,0.28), 0 10px 34px rgba(0,0,0,0.6)";
export const CARD = "rgba(12,18,16,0.86)";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** A springy pop for things that land on a beat: readable from its second frame. */
export const usePop = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 260, mass: 0.6 } });
};

/** A slam: comes from big to its size in four frames, with no bounce. */
export const useSlam = (delay = 0, from = 1.6) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame - delay, [0, 4], [0, 1], CLAMP);
  const eased = 1 - Math.pow(1 - t, 3);
  return { scale: from + (1 - from) * eased, opacity: frame < delay ? 0 : interpolate(frame - delay, [0, 1], [0.5, 1], CLAMP) };
};

/** A quick rise for text. */
export const useRise = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 200, stiffness: 240 } });
};

/** Fades the last frames of an element so it does not pop off. */
export const useExit = (frames = 4) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return interpolate(frame, [durationInFrames - frames, durationInFrames - 1], [1, 0], CLAMP);
};

export const clamp = CLAMP;

/** Seconds of the reel to frames inside an element that starts at `from`. */
export const useLocal = (from: number) => {
  const { fps } = useVideoConfig();
  return (seconds: number | undefined, fallback = 0) => (seconds === undefined ? fallback : Math.max(0, Math.round((seconds - from) * fps)));
};

/** "*word*" marks the words to highlight. */
export const parts = (text: string) =>
  text
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((p) => (p.startsWith("*") && p.endsWith("*") ? { text: p.slice(1, -1), hi: true } : { text: p, hi: false }));

export const Rich: React.FC<{ text: string; hi: "block" | "color"; color?: string; ink?: string }> = ({ text, hi, color = C.lime, ink = C.ink }) => (
  <>
    {parts(text).map((p, i) =>
      !p.hi ? (
        <span key={i}>{p.text}</span>
      ) : hi === "block" ? (
        <span key={i} style={{ background: color, color: ink, padding: "0 0.16em", borderRadius: "0.14em", textShadow: "none", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
          {p.text}
        </span>
      ) : (
        <span key={i} style={{ color }}>
          {p.text}
        </span>
      ),
    )}
  </>
);

export const Paw: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <ellipse cx="5.2" cy="10.4" rx="2.1" ry="2.7" />
    <ellipse cx="9.6" cy="5.9" rx="2.1" ry="2.8" />
    <ellipse cx="14.4" cy="5.9" rx="2.1" ry="2.8" />
    <ellipse cx="18.8" cy="10.4" rx="2.1" ry="2.7" />
    <path d="M12 11.2c-3.3 0-6 2.9-6 5.7 0 1.9 1.4 3 3.1 3 1.2 0 1.9-.6 2.9-.6s1.7.6 2.9.6c1.7 0 3.1-1.1 3.1-3 0-2.8-2.7-5.7-6-5.7z" />
  </svg>
);
