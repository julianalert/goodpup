// The recipe of a reel: what reels/<id>/reel.json holds.
// All positions are pixels on a 1080 x 1920 canvas; all times are seconds of the reel.
// scripts/check.mjs reads the same shape, so a new field belongs in both files.

export const TONES = {
  lime: "#c8f169",
  green: "#1a6b4a",
  coral: "#ff5a3c",
  lilac: "#8f7bff",
  amber: "#ffb72e",
  cyan: "#3fe0ff",
  pink: "#ff3fd0",
  ink: "#14261e",
  white: "#ffffff",
  night: "#0a0f0d",
} as const;
export type Tone = keyof typeof TONES;

type Span = { from: number; to: number };

export type Shot = Span & {
  /** Picture or clip inside public/, e.g. "work/<id>/01-door.mp4". */
  src: string;
  /** Slow zoom from the first to the second scale over the shot. Default [1.04, 1.12]. */
  zoom?: [number, number];
  /** Slow drift, in percent of the frame: [[x0, y0], [x1, y1]]. */
  pan?: [[number, number], [number, number]];
  /** Point the zoom grows from, e.g. "50% 30%". */
  origin?: string;
  /** Which part of the picture stays in frame when it is cropped (CSS object-position). */
  focus?: string;
  /** Seconds at which the picture jumps closer: a cut without a cut. */
  punch?: number[];
  /** Seconds at which the picture shakes for a moment (an impact). */
  shake?: number[];
  /** How the shot arrives. "cut" is a hard cut (the default). */
  enter?: "cut" | "flash" | "slam" | "whip";
  /** Clips only: playback speed, and the second of the clip to start from. */
  rate?: number;
  clipFrom?: number;
  /** Clips only: volume of the clip's own sound (0 to 1). Clips are silent unless this is set. */
  sound?: number;
  /** Darkens the picture (0 to 1) so text on it reads. */
  dim?: number;
  /** A colour grade: "night" is the dusk look of the dog's-eye view. */
  grade?: "none" | "night" | "warm" | "cold" | "mono";
  /** Half of the screen instead of all of it, for a side-by-side comparison. */
  half?: "top" | "bottom";
};

export type Row = { text: string; mark?: "check" | "cross" | "dot" | "num" };

export type El =
  /** The hook. Its first line is on screen, complete, at the first frame of the reel. */
  | (Span & { type: "hook"; lines: string[]; at?: number[]; y?: number; size?: number; kicker?: string; look?: "plain" | "block"; rotate?: number })
  /** One short line, slammed on: a caption for a picture ("Your walk" / "His walk"). */
  | (Span & { type: "label"; text: string; x: number; y: number; size?: number; tone?: Tone; bg?: Tone; rotate?: number })
  /** A pin on something in the picture, with one or two short lines. */
  | (Span & { type: "tag"; x: number; y: number; text: string; sub?: string; side?: "left" | "right"; tone?: Tone })
  /** A pulsing circle around something in the picture. */
  | (Span & { type: "ring"; x: number; y: number; size?: number; label?: string; tone?: Tone })
  /** Rings that spread from a point: a sound, a smell, an alarm. */
  | (Span & { type: "waves"; x: number; y: number; tone?: Tone; maxR?: number; every?: number; at?: number[]; width?: number })
  /** A gauge that moves from one percentage to another. */
  | (Span & { type: "meter"; x?: number; y: number; w?: number; label: string; fromPct: number; toPct: number; at: number; dur: number; note?: string; rising?: "bad" | "good" })
  /** A number that counts. With steps, it ticks one by one. */
  | (Span & { type: "counter"; x: number; y: number; fromN: number; toN: number; at: number; dur: number; prefix?: string; suffix?: string; label?: string; size?: number; tone?: Tone; steps?: boolean })
  /** Two or three bars to compare. */
  | (Span & { type: "bars"; y: number; title?: string; items: { label: string; value: string; pct: number; tone?: Tone }[]; at?: number[] })
  /** Big lines of text that come in one by one. *Stars* mark the words to colour. */
  | (Span & { type: "headline"; lines: string[]; at?: number[]; y?: number; size?: number; align?: "left" | "center"; tone?: Tone })
  /** One huge word for half a second. */
  | (Span & { type: "word"; text: string; y?: number; size?: number; tone?: Tone; bg?: Tone; rotate?: number })
  /** A rubber stamp slammed on the picture. */
  | (Span & { type: "stamp"; text: string; x: number; y: number; size?: number; tone?: Tone; rotate?: number })
  /** Steps in a row, lit one after the other. */
  | (Span & { type: "chips"; y: number; items: string[]; at: number[]; arrows?: boolean })
  /** A card with rows that land one by one. */
  | (Span & { type: "list"; y: number; title?: string; kicker?: string; rows: Row[]; at?: number[]; x?: number; w?: number })
  /** An arrow that draws itself from one point to another. */
  | (Span & { type: "arrow"; x1: number; y1: number; x2: number; y2: number; tone?: Tone; bend?: number })
  /** Everything darkens except a circle. */
  | (Span & { type: "spot"; x: number; y: number; r: number; dim?: number })
  /** A flash of colour over the whole frame. */
  | (Span & { type: "flash"; tone?: Tone })
  /** The last beat: what to do next. */
  | (Span & { type: "cta"; y: number; text: string; sub?: string });

export type CaptionWord = { word: string; start: number; end: number };

export type Sound = {
  /** A name from public/sfx/index.json ("pop", "whoosh", "thud"...) or a file inside public/. */
  name?: string;
  src?: string;
  at: number;
  volume?: number;
  /** Filled in by the render script. */
  onset?: number;
  gain?: number;
};

export type ReelProps = {
  id: string;
  /** Length in seconds. */
  duration: number;
  /** Top bar: "PawCraft · Dog's-eye view". */
  series?: string | null;
  shots: Shot[];
  elements: El[];
  /** Word-by-word captions of the voice. `skip` hides them where on-screen text already carries the line. */
  captions?: { from: number; to: number; y?: number; skip?: [number, number][] } | null;
  /** Filled in by the render script from the voice timing. */
  words?: CaptionWord[];
  voice?: { src: string; volume?: number } | null;
  music?: { src: string; volume?: number } | null;
  sounds?: Sound[];
};

export const FPS = 30;
export const W = 1080;
export const H = 1920;
/** What the apps cover: text and anything that matters stays inside. */
export const SAFE = { top: 230, bottom: 1490, left: 64, right: 1016 };
