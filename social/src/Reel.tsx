import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Element } from "./elements";
import { BODY, C, Paw, SHADOW, clamp } from "./kit";
import { H, W, type CaptionWord, type ReelProps, type Shot as ShotProps } from "./types";

/**
 * Reel: one vertical clip built for retention.
 * The hook is complete at frame 0 (picture, text and sound), cuts are hard, and the
 * timeline is a list of small elements that each land on a word of the voice, so
 * something changes on screen every two or three seconds. scripts/check.mjs refuses
 * a recipe that breaks those rules before anything is rendered.
 */

const isVideo = (src: string) => /\.(mp4|mov|webm|m4v)$/i.test(src);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

const GRADES: Record<NonNullable<ShotProps["grade"]>, { filter: string; wash?: string }> = {
  none: { filter: "none" },
  night: { filter: "saturate(0.5) brightness(0.6) contrast(1.18)", wash: "rgba(22,40,96,0.42)" },
  warm: { filter: "saturate(1.12) contrast(1.05) sepia(0.14)" },
  cold: { filter: "saturate(0.82) brightness(0.94) contrast(1.06)", wash: "rgba(30,60,110,0.2)" },
  mono: { filter: "grayscale(1) contrast(1.12)" },
};

const Shot: React.FC<{ shot: ShotProps }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const local = (t: number) => Math.round((t - shot.from) * fps);
  const [z0, z1] = shot.zoom ?? [1.04, 1.12];
  let scale = interpolate(frame, [0, durationInFrames], [z0, z1], clamp);
  for (const t of shot.punch ?? []) scale *= 1 + 0.08 * interpolate(frame, [local(t), local(t) + 2], [0, 1], clamp);
  const enter = shot.enter ?? "cut";
  if (enter === "slam") scale *= 1 + 0.24 * (1 - easeOut(interpolate(frame, [0, 6], [0, 1], clamp)));
  const whip = enter === "whip" ? 1 - easeOut(interpolate(frame, [0, 5], [0, 1], clamp)) : 0;
  let dx = whip * W * 0.9;
  let dy = 0;
  for (const t of shot.shake ?? []) {
    const age = frame - local(t);
    if (age >= 0 && age < 9) {
      const amp = 26 * (1 - age / 9);
      dx += amp * Math.sin(age * 2.9);
      dy += amp * Math.cos(age * 3.7);
    }
  }
  const p = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
  const panX = shot.pan ? shot.pan[0][0] + (shot.pan[1][0] - shot.pan[0][0]) * p : 0;
  const panY = shot.pan ? shot.pan[0][1] + (shot.pan[1][1] - shot.pan[0][1]) * p : 0;
  const grade = GRADES[shot.grade ?? "none"];
  const media: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: shot.focus ?? "50% 50%" };
  const box: React.CSSProperties = shot.half ? { position: "absolute", left: 0, width: W, top: shot.half === "top" ? 0 : H / 2, height: H / 2, overflow: "hidden" } : { position: "absolute", inset: 0, overflow: "hidden" };
  return (
    <div style={box}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${dy}px) translate(${panX}%, ${panY}%) scale(${scale})`, transformOrigin: shot.origin ?? "50% 50%", filter: `${grade.filter}${whip > 0.02 ? ` blur(${Math.round(whip * 26)}px)` : ""}` }}>
        {isVideo(shot.src) ? (
          <OffthreadVideo src={staticFile(shot.src)} muted={!shot.sound} volume={shot.sound ?? 0} playbackRate={shot.rate ?? 1} trimBefore={Math.round((shot.clipFrom ?? 0) * fps)} style={media} />
        ) : (
          <Img src={staticFile(shot.src)} style={media} />
        )}
      </div>
      {grade.wash ? <div style={{ position: "absolute", inset: 0, background: grade.wash, mixBlendMode: "multiply" }} /> : null}
      {shot.dim ? <div style={{ position: "absolute", inset: 0, background: `rgba(6,10,9,${shot.dim})` }} /> : null}
      {enter === "flash" ? <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: interpolate(frame, [0, 5], [0.85, 0], clamp) }} /> : null}
      {shot.half ? <div style={{ position: "absolute", left: 0, right: 0, height: 8, background: C.white, ...(shot.half === "top" ? { bottom: 0 } : { top: 0 }) }} /> : null}
    </div>
  );
};

// ---------- captions ----------

type Chunk = { words: CaptionWord[]; start: number; end: number };

/** Two or three words at a time: short enough to read in one glance, cut at punctuation and pauses. */
export const toChunks = (words: CaptionWord[]): Chunk[] => {
  const chunks: Chunk[] = [];
  let current: CaptionWord[] = [];
  const flush = () => {
    if (current.length) chunks.push({ words: current, start: current[0].start, end: current[current.length - 1].end });
    current = [];
  };
  words.forEach((w, i) => {
    const length = current.reduce((n, c) => n + c.word.length + 1, 0);
    if (current.length >= 3 || (current.length && length + w.word.length > 18)) flush();
    current.push(w);
    const next = words[i + 1];
    if (/[.,!?;:]$/.test(w.word) || !next || next.start - w.end > 0.32) flush();
  });
  return chunks;
};

const Captions: React.FC<{ words: CaptionWord[]; config: NonNullable<ReelProps["captions"]> }> = ({ words, config }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const chunks = React.useMemo(() => toChunks(words), [words]);
  if (t < config.from || t > config.to) return null;
  if ((config.skip ?? []).some(([a, b]) => t >= a && t < b)) return null;
  const index = chunks.findIndex((c, i) => t >= c.start - 0.03 && t < (chunks[i + 1]?.start ?? c.end + 0.3) - 0.03);
  const chunk = chunks[index];
  if (!chunk || t > chunk.end + 0.3) return null;
  const since = (t - (chunk.start - 0.03)) * fps;
  const scale = 0.9 + 0.1 * easeOut(interpolate(since, [0, 3], [0, 1], clamp));
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: config.y ?? 1340, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${scale})`, display: "flex", gap: 14, background: C.white, borderRadius: 26, padding: "14px 22px 18px", boxShadow: "0 12px 36px rgba(0,0,0,0.5)" }}>
        {chunk.words.map((w, i) => {
          const active = t >= w.start - 0.03 && t < (chunk.words[i + 1]?.start ?? w.end + 0.3) - 0.03;
          return (
            <span key={i} style={{ fontFamily: BODY, fontWeight: 800, fontSize: 60, lineHeight: 1.1, color: C.ink, background: active ? C.lime : "transparent", borderRadius: 12, padding: "0 10px", margin: "0 -4px" }}>
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- top bar ----------

const Chrome: React.FC<{ series: string }> = ({ series }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames - 1], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 64, width: 952, top: 232 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: C.lime, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Paw size={26} color={C.ink} />
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 28, letterSpacing: "0.12em", textTransform: "uppercase", color: C.white, textShadow: SHADOW }}>{series}</div>
      </div>
      <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.26)", marginTop: 16, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${progress * 100}%`, background: C.lime, borderRadius: 3 }} />
      </div>
    </div>
  );
};

// ---------- the reel ----------

export const Reel: React.FC<ReelProps> = (props) => {
  const { fps, durationInFrames } = useVideoConfig();
  const f = (seconds: number) => Math.round(seconds * fps);
  const span = (from: number, to: number) => ({ from: f(from), durationInFrames: Math.max(1, f(to) - f(from)) });
  const musicVolume = props.music?.volume ?? 0.1;
  return (
    <AbsoluteFill style={{ backgroundColor: C.night }}>
      {props.shots.map((shot, i) => (
        <Sequence key={`s${i}`} {...span(shot.from, shot.to)} premountFor={fps}>
          <Shot shot={shot} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0px, rgba(0,0,0,0) 420px, rgba(0,0,0,0) 1180px, rgba(0,0,0,0.5) 1920px)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.34) 100%)" }} />
      {props.elements.map((el, i) => (
        <Sequence key={`e${i}`} {...span(el.from, el.to)} layout="none">
          <Element el={el} />
        </Sequence>
      ))}
      {props.series ? <Chrome series={props.series} /> : null}
      {props.captions && props.words?.length ? <Captions words={props.words} config={props.captions} /> : null}
      {props.voice ? <Audio src={staticFile(props.voice.src)} volume={props.voice.volume ?? 1} /> : null}
      {props.music ? <Audio src={staticFile(props.music.src)} loop volume={(fr) => musicVolume * interpolate(fr, [durationInFrames - 12, durationInFrames - 1], [1, 0.25], clamp)} /> : null}
      {(props.sounds ?? []).map((s, i) =>
        s.src ? (
          <Sequence key={`a${i}`} from={Math.max(0, f(s.at - (s.onset ?? 0)))} layout="none">
            <Audio src={staticFile(s.src)} volume={Math.min(1, (s.gain ?? 1) * (s.volume ?? 0.3))} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};
