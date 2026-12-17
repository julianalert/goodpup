import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, CARD, DISPLAY, Rich, SHADOW, clamp, useExit, useLocal, usePop, useRise, useSlam } from "./kit";
import { H, W, type El, type Row, type Tone } from "./types";

type Of<T extends El["type"]> = Extract<El, { type: T }>;
const tone = (t: Tone | undefined, fallback: Tone) => C[t ?? fallback];
const onTone = (t: Tone) => (t === "lime" || t === "amber" || t === "cyan" || t === "white" ? C.ink : C.white);

// ---------- hook ----------

const HookLine: React.FC<{ text: string; delay: number; size: number; look: "plain" | "block"; still: boolean }> = ({ text, delay, size, look, still }) => {
  const frame = useCurrentFrame();
  const slam = useSlam(delay, 1.7);
  // The first line never animates in: it is complete at frame 0 and only settles a little.
  const settle = 1 + 0.06 * (1 - interpolate(frame, [0, 6], [0, 1], clamp)) ** 2;
  const scale = still ? settle : slam.scale;
  const opacity = still ? 1 : slam.opacity;
  const block = look === "block";
  return (
    <div style={{ transform: `scale(${scale})`, opacity, display: "flex", justifyContent: "center" }}>
      <span
        style={{
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.04,
          letterSpacing: "-0.025em",
          textTransform: "uppercase",
          textAlign: "center",
          textWrap: "balance",
          color: block ? C.ink : C.white,
          background: block ? C.white : "transparent",
          padding: block ? "0.06em 0.26em 0.1em" : 0,
          borderRadius: block ? "0.16em" : 0,
          textShadow: block ? "none" : SHADOW,
          boxShadow: block ? "0 12px 40px rgba(0,0,0,0.5)" : "none",
        }}
      >
        <Rich text={text} hi="block" />
      </span>
    </div>
  );
};

export const Hook: React.FC<{ el: Of<"hook"> }> = ({ el }) => {
  const local = useLocal(el.from);
  const exit = useExit(3);
  const look = el.look ?? "plain";
  return (
    <div style={{ position: "absolute", left: 54, width: W - 108, top: el.y ?? 430, opacity: exit, transform: `rotate(${el.rotate ?? 0}deg)`, display: "flex", flexDirection: "column", gap: look === "block" ? 14 : 6, alignItems: "center" }}>
      {el.kicker ? (
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 30, letterSpacing: "0.1em", textTransform: "uppercase", color: C.ink, background: C.lime, padding: "8px 20px", borderRadius: 999, marginBottom: 14 }}>
          {el.kicker}
        </div>
      ) : null}
      {el.lines.map((line, i) => {
        const delay = local(el.at?.[i], 0);
        return <HookLine key={i} text={line} delay={delay} size={el.size ?? 124} look={look} still={delay === 0} />;
      })}
    </div>
  );
};

// ---------- label, word, stamp ----------

export const Label: React.FC<{ el: Of<"label"> }> = ({ el }) => {
  const slam = useSlam(0, 1.5);
  const exit = useExit(3);
  const bg = el.bg ? C[el.bg] : null;
  const color = el.tone ? C[el.tone] : el.bg ? onTone(el.bg) : C.white;
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: el.y, display: "flex", justifyContent: "center", transform: `translateX(${el.x - W / 2}px)`, opacity: exit * slam.opacity }}>
      <div
        style={{
          transform: `scale(${slam.scale}) rotate(${el.rotate ?? 0}deg)`,
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: el.size ?? 110,
          lineHeight: 1,
          letterSpacing: "-0.02em",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          color,
          background: bg ?? "transparent",
          padding: bg ? "0.1em 0.3em 0.14em" : 0,
          borderRadius: bg ? "0.16em" : 0,
          textShadow: bg ? "none" : SHADOW,
          boxShadow: bg ? "0 12px 40px rgba(0,0,0,0.45)" : "none",
        }}
      >
        {el.text}
      </div>
    </div>
  );
};

export const Word: React.FC<{ el: Of<"word"> }> = ({ el }) => {
  const slam = useSlam(0, 2.3);
  const exit = useExit(3);
  const bg = el.bg ? C[el.bg] : null;
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: el.y ?? 760, display: "flex", justifyContent: "center", opacity: exit * slam.opacity }}>
      <div
        style={{
          transform: `scale(${slam.scale}) rotate(${el.rotate ?? -3}deg)`,
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: el.size ?? 220,
          lineHeight: 0.95,
          letterSpacing: "-0.03em",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          color: el.tone ? C[el.tone] : bg ? onTone(el.bg!) : C.white,
          background: bg ?? "transparent",
          padding: bg ? "0.06em 0.22em 0.1em" : 0,
          borderRadius: bg ? "0.12em" : 0,
          textShadow: bg ? "none" : SHADOW,
        }}
      >
        {el.text}
      </div>
    </div>
  );
};

export const Stamp: React.FC<{ el: Of<"stamp"> }> = ({ el }) => {
  const slam = useSlam(0, 2.6);
  const exit = useExit(3);
  const color = tone(el.tone, "coral");
  return (
    <div style={{ position: "absolute", left: el.x, top: el.y, width: 0, height: 0, opacity: exit * slam.opacity }}>
      <div
        style={{
          position: "absolute",
          transform: `translate(-50%, -50%) scale(${slam.scale}) rotate(${el.rotate ?? -9}deg)`,
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: el.size ?? 96,
          lineHeight: 1,
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          color,
          border: `10px solid ${color}`,
          borderRadius: 22,
          padding: "0.14em 0.34em 0.2em",
          background: "rgba(10,15,13,0.55)",
          boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
        }}
      >
        {el.text}
      </div>
    </div>
  );
};

// ---------- tag, ring, waves, arrow, spot, flash ----------

export const Tag: React.FC<{ el: Of<"tag"> }> = ({ el }) => {
  const frame = useCurrentFrame();
  const pop = usePop(0);
  const exit = useExit();
  const color = tone(el.tone, "lime");
  const left = el.side === "left";
  const halo = 1 + 0.5 * ((frame % 24) / 24);
  return (
    <div style={{ position: "absolute", left: el.x, top: el.y, opacity: exit }}>
      <div style={{ position: "absolute", left: -30, top: -30, width: 60, height: 60, borderRadius: 60, border: `4px solid ${color}`, transform: `scale(${halo * pop})`, opacity: 1 - (frame % 24) / 24 }} />
      <div style={{ position: "absolute", left: -13, top: -13, width: 26, height: 26, borderRadius: 26, background: color, boxShadow: `0 0 24px ${color}`, transform: `scale(${pop})` }} />
      <div
        style={{
          position: "absolute",
          top: -46,
          ...(left ? { right: 36 } : { left: 36 }),
          transform: `scale(${pop})`,
          transformOrigin: left ? "100% 50%" : "0% 50%",
          background: CARD,
          border: `3px solid ${color}`,
          borderRadius: 20,
          padding: "12px 22px 14px",
          whiteSpace: "nowrap",
          boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
        }}
      >
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 40, lineHeight: 1.1, color: C.white }}>{el.text}</div>
        {el.sub ? <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, lineHeight: 1.2, color }}>{el.sub}</div> : null}
      </div>
    </div>
  );
};

export const Ring: React.FC<{ el: Of<"ring"> }> = ({ el }) => {
  const frame = useCurrentFrame();
  const pop = usePop(0);
  const exit = useExit();
  const color = tone(el.tone, "amber");
  const size = el.size ?? 220;
  const beat = 1 + 0.05 * Math.sin((frame / 30) * Math.PI * 4);
  const echo = (frame % 30) / 30;
  return (
    <div style={{ position: "absolute", left: el.x, top: el.y, opacity: exit }}>
      <div style={{ position: "absolute", left: -size / 2, top: -size / 2, width: size, height: size, borderRadius: size, border: `5px solid ${color}`, transform: `scale(${1 + echo * 0.6})`, opacity: (1 - echo) * 0.8 }} />
      <div style={{ position: "absolute", left: -size / 2, top: -size / 2, width: size, height: size, borderRadius: size, border: `9px solid ${color}`, boxShadow: `0 0 40px ${color}, inset 0 0 30px ${color}55`, transform: `scale(${pop * beat})` }} />
      {el.label ? (
        <div style={{ position: "absolute", top: size / 2 + 22, left: 0, width: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ transform: `scale(${pop})`, background: color, color: onTone(el.tone ?? "amber"), fontFamily: BODY, fontWeight: 800, fontSize: 36, padding: "8px 22px 10px", borderRadius: 999, whiteSpace: "nowrap", boxShadow: "0 8px 26px rgba(0,0,0,0.5)" }}>{el.label}</div>
        </div>
      ) : null}
    </div>
  );
};

export const Waves: React.FC<{ el: Of<"waves"> }> = ({ el }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const local = useLocal(el.from);
  const exit = useExit(5);
  const color = tone(el.tone, "cyan");
  const maxR = el.maxR ?? 900;
  const life = Math.round(fps * 1.1);
  const starts = el.at ? el.at.map((t) => local(t)) : Array.from({ length: Math.ceil(durationInFrames / ((el.every ?? 0.45) * fps)) }, (_, i) => Math.round(i * (el.every ?? 0.45) * fps));
  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 0 18px ${color})` }}>
        {starts.map((s, i) => {
          const age = frame - s;
          if (age < 0 || age > life) return null;
          const p = age / life;
          const eased = 1 - Math.pow(1 - p, 2);
          return <circle key={i} cx={el.x} cy={el.y} r={30 + eased * maxR} fill="none" stroke={color} strokeWidth={(el.width ?? 12) * (1 - p * 0.7)} opacity={(1 - p) * 0.95} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Arrow: React.FC<{ el: Of<"arrow"> }> = ({ el }) => {
  const frame = useCurrentFrame();
  const exit = useExit();
  const color = tone(el.tone, "lime");
  const draw = interpolate(frame, [0, 7], [0, 1], clamp);
  const mx = (el.x1 + el.x2) / 2;
  const my = (el.y1 + el.y2) / 2;
  const dx = el.x2 - el.x1;
  const dy = el.y2 - el.y1;
  const len = Math.hypot(dx, dy) || 1;
  const bend = el.bend ?? 0.22;
  const cx = mx - (dy / len) * len * bend;
  const cy = my + (dx / len) * len * bend;
  const angle = (Math.atan2(el.y2 - cy, el.x2 - cx) * 180) / Math.PI;
  const total = len * 1.25;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: exit, filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.55))" }}>
      <path d={`M ${el.x1} ${el.y1} Q ${cx} ${cy} ${el.x2} ${el.y2}`} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" strokeDasharray={total} strokeDashoffset={total * (1 - draw)} />
      <g transform={`translate(${el.x2} ${el.y2}) rotate(${angle})`} opacity={draw >= 0.95 ? 1 : 0}>
        <path d="M 6 0 L -34 -24 L -34 24 Z" fill={color} />
      </g>
    </svg>
  );
};

export const Spot: React.FC<{ el: Of<"spot"> }> = ({ el }) => {
  const frame = useCurrentFrame();
  const exit = useExit();
  const p = interpolate(frame, [0, 5], [0, 1], clamp) * exit;
  const dim = el.dim ?? 0.72;
  return <AbsoluteFill style={{ background: `radial-gradient(circle at ${el.x}px ${el.y}px, rgba(0,0,0,0) ${el.r}px, rgba(0,0,0,${dim * p}) ${el.r + 90}px)` }} />;
};

export const Flash: React.FC<{ el: Of<"flash"> }> = ({ el }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return <AbsoluteFill style={{ background: tone(el.tone, "white"), opacity: interpolate(frame, [0, Math.max(2, durationInFrames - 1)], [0.9, 0], clamp) }} />;
};

// ---------- meter, counter, bars ----------

export const Meter: React.FC<{ el: Of<"meter"> }> = ({ el }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = useLocal(el.from);
  const pop = usePop(0);
  const exit = useExit();
  const start = local(el.at);
  const pct = interpolate(frame, [start, start + el.dur * fps], [el.fromPct, el.toPct], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const level = el.rising === "bad" ? 100 - pct : pct;
  const color = level > 60 ? C.lime : level > 30 ? C.amber : C.coral;
  const bars = 28;
  const w = el.w ?? 952;
  return (
    <div style={{ position: "absolute", left: el.x ?? 64, top: el.y, width: w, opacity: exit, transform: `scale(${0.9 + 0.1 * pop})`, background: CARD, borderRadius: 30, padding: "28px 34px 30px", boxShadow: "0 16px 50px rgba(0,0,0,0.55)", border: "2px solid rgba(255,255,255,0.14)" }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 34, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.82)", paddingBottom: 12 }}>{el.label}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 104, lineHeight: 1, color }}>{Math.round(pct)}%</div>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 18, height: 64, alignItems: "center" }}>
        {Array.from({ length: bars }, (_, i) => {
          const on = (i + 0.5) / bars <= pct / 100;
          const wobble = on ? 0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + frame / 3)) : 0.16;
          return <div key={i} style={{ flex: 1, height: `${wobble * 100}%`, borderRadius: 8, background: on ? color : "rgba(255,255,255,0.22)" }} />;
        })}
      </div>
      {el.note ? <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.78)", marginTop: 16 }}>{el.note}</div> : null}
    </div>
  );
};

export const Counter: React.FC<{ el: Of<"counter"> }> = ({ el }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = useLocal(el.from);
  const slam = useSlam(0, 1.5);
  const exit = useExit();
  const start = local(el.at);
  const raw = interpolate(frame, [start, start + el.dur * fps], [el.fromN, el.toN], clamp);
  const value = Math.round(raw);
  // With steps, every new number gives a small kick.
  const span = Math.max(1, Math.abs(el.toN - el.fromN));
  const perStep = (el.dur * fps) / span;
  const sinceStep = el.steps && frame >= start ? (frame - start) % perStep : 99;
  const kick = el.steps && frame < start + el.dur * fps ? 1 + 0.12 * Math.max(0, 1 - sinceStep / 4) : 1;
  const color = tone(el.tone, "lime");
  return (
    <div style={{ position: "absolute", left: el.x, top: el.y, width: 0, opacity: exit * slam.opacity }}>
      <div style={{ position: "absolute", transform: `translate(-50%, 0) scale(${slam.scale})`, display: "flex", flexDirection: "column", alignItems: "center", whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: el.size ?? 210, lineHeight: 0.95, letterSpacing: "-0.03em", color, textShadow: SHADOW, transform: `scale(${kick})` }}>
          {el.prefix ?? ""}
          {value.toLocaleString("en-US")}
          {el.suffix ?? ""}
        </div>
        {el.label ? <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 40, color: C.white, background: CARD, padding: "8px 24px 10px", borderRadius: 999, marginTop: 14 }}>{el.label}</div> : null}
      </div>
    </div>
  );
};

export const Bars: React.FC<{ el: Of<"bars"> }> = ({ el }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = useLocal(el.from);
  const pop = usePop(0);
  const exit = useExit();
  return (
    <div style={{ position: "absolute", left: 64, top: el.y, width: 952, opacity: exit, transform: `scale(${0.9 + 0.1 * pop})`, background: CARD, borderRadius: 30, padding: "28px 34px 34px", boxShadow: "0 16px 50px rgba(0,0,0,0.55)", border: "2px solid rgba(255,255,255,0.14)" }}>
      {el.title ? <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 34, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.82)", marginBottom: 20 }}>{el.title}</div> : null}
      {el.items.map((item, i) => {
        const start = local(el.at?.[i], i * 8);
        const grow = interpolate(frame, [start, start + fps * 0.5], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
        const color = tone(item.tone, i === 0 ? "white" : "lime");
        return (
          <div key={i} style={{ marginTop: i ? 22 : 0, opacity: frame >= start ? 1 : 0.25 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 40, color: C.white }}>{item.label}</div>
              <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 56, color, opacity: grow }}>{item.value}</div>
            </div>
            <div style={{ height: 34, borderRadius: 17, background: "rgba(255,255,255,0.16)", marginTop: 8, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${Math.max(2, item.pct * grow)}%`, borderRadius: 17, background: color, boxShadow: `0 0 26px ${color}` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- headline, chips, list, cta ----------

const HeadLine: React.FC<{ text: string; delay: number; size: number; align: "left" | "center"; color: string }> = ({ text, delay, size, align, color }) => {
  const rise = useRise(delay);
  const frame = useCurrentFrame();
  return (
    <div style={{ opacity: frame >= delay ? Math.min(1, rise * 1.6) : 0, transform: `translateY(${(1 - rise) * 34}px) scale(${0.94 + 0.06 * rise})`, fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1.06, letterSpacing: "-0.02em", textAlign: align, color: C.white, textShadow: SHADOW, textWrap: "balance" }}>
      <Rich text={text} hi="color" color={color} />
    </div>
  );
};

export const Headline: React.FC<{ el: Of<"headline"> }> = ({ el }) => {
  const local = useLocal(el.from);
  const exit = useExit();
  const align = el.align ?? "center";
  return (
    <div style={{ position: "absolute", left: 64, width: 952, top: el.y ?? 600, opacity: exit, display: "flex", flexDirection: "column", gap: 10 }}>
      {el.lines.map((line, i) => (
        <HeadLine key={i} text={line} delay={local(el.at?.[i], i * 10)} size={el.size ?? 104} align={align} color={tone(el.tone, "lime")} />
      ))}
    </div>
  );
};

const Chip: React.FC<{ text: string; index: number; delay: number; next: number | null; arrow: boolean }> = ({ text, index, delay, next, arrow }) => {
  const frame = useCurrentFrame();
  const pop = usePop(delay);
  const current = frame >= delay && (next === null || frame < next);
  if (frame < delay) return null;
  return (
    <>
      {arrow && index > 0 ? <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 40, color: C.white, opacity: pop, textShadow: SHADOW }}>→</div> : null}
      <div style={{ transform: `scale(${pop})`, display: "flex", alignItems: "center", gap: 12, background: current ? C.lime : C.white, color: C.ink, fontFamily: BODY, fontWeight: 800, fontSize: 42, padding: "12px 26px 14px 16px", borderRadius: 999, boxShadow: "0 10px 30px rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>
        <span style={{ width: 50, height: 50, borderRadius: 50, background: C.ink, color: current ? C.lime : C.white, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>{index + 1}</span>
        {text}
      </div>
    </>
  );
};

export const Chips: React.FC<{ el: Of<"chips"> }> = ({ el }) => {
  const local = useLocal(el.from);
  const exit = useExit();
  const delays = el.items.map((_, i) => local(el.at[i], i * 12));
  return (
    <div style={{ position: "absolute", left: 64, width: 952, top: el.y, opacity: exit, display: "flex", flexWrap: "wrap", gap: "18px 14px", alignItems: "center", justifyContent: "center" }}>
      {el.items.map((text, i) => (
        <Chip key={i} text={text} index={i} delay={delays[i]} next={delays[i + 1] ?? null} arrow={el.arrows ?? true} />
      ))}
    </div>
  );
};

const Mark: React.FC<{ row: Row; index: number }> = ({ row, index }) => {
  const mark = row.mark ?? "check";
  const bg = mark === "cross" ? C.coral : mark === "check" ? C.lime : mark === "num" ? C.white : "rgba(255,255,255,0.5)";
  const size = mark === "dot" ? 22 : 56;
  return (
    <div style={{ width: 56, display: "flex", justifyContent: "center", flexShrink: 0 }}>
      <div style={{ width: size, height: size, borderRadius: size, background: bg, color: mark === "cross" ? C.white : C.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 800, fontSize: 34 }}>
        {mark === "check" ? "✓" : mark === "cross" ? "✕" : mark === "num" ? index + 1 : ""}
      </div>
    </div>
  );
};

const ListRow: React.FC<{ row: Row; index: number; delay: number }> = ({ row, index, delay }) => {
  const frame = useCurrentFrame();
  const pop = usePop(delay);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: frame >= delay ? 1 : 0, transform: `translateX(${(1 - pop) * -40}px)`, marginTop: 20 }}>
      <Mark row={row} index={index} />
      <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 44, lineHeight: 1.15, color: C.white }}>
        <Rich text={row.text} hi="color" />
      </div>
    </div>
  );
};

export const List: React.FC<{ el: Of<"list"> }> = ({ el }) => {
  const local = useLocal(el.from);
  const pop = usePop(0);
  const exit = useExit();
  return (
    <div style={{ position: "absolute", left: el.x ?? 64, top: el.y, width: el.w ?? 952, opacity: exit, transform: `scale(${0.9 + 0.1 * pop})`, background: CARD, borderRadius: 30, padding: "30px 34px 36px", boxShadow: "0 16px 50px rgba(0,0,0,0.55)", border: "2px solid rgba(255,255,255,0.14)" }}>
      {el.kicker ? <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 30, letterSpacing: "0.1em", textTransform: "uppercase", color: C.lime }}>{el.kicker}</div> : null}
      {el.title ? <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 64, lineHeight: 1.05, color: C.white, marginTop: el.kicker ? 8 : 0 }}>{el.title}</div> : null}
      {el.rows.map((row, i) => (
        <ListRow key={i} row={row} index={i} delay={local(el.at?.[i], 6 + i * 12)} />
      ))}
    </div>
  );
};

export const Cta: React.FC<{ el: Of<"cta"> }> = ({ el }) => {
  const frame = useCurrentFrame();
  const pop = usePop(0);
  const beat = 1 + 0.035 * Math.sin((frame / 30) * Math.PI * 3);
  return (
    <div style={{ position: "absolute", left: 64, width: 952, top: el.y, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ transform: `scale(${pop * beat})`, display: "flex", alignItems: "center", gap: 16, background: C.lime, color: C.ink, fontFamily: BODY, fontWeight: 800, fontSize: 54, padding: "20px 40px 24px", borderRadius: 999, boxShadow: `0 0 60px ${C.lime}66, 0 14px 40px rgba(0,0,0,0.55)`, whiteSpace: "nowrap" }}>
        {el.text}
        <span style={{ transform: `translateX(${4 + 6 * Math.sin((frame / 30) * Math.PI * 3)}px)` }}>→</span>
      </div>
      {el.sub ? <div style={{ opacity: pop, fontFamily: BODY, fontWeight: 700, fontSize: 38, color: C.white, textShadow: SHADOW, textAlign: "center" }}>{el.sub}</div> : null}
    </div>
  );
};

export const Element: React.FC<{ el: El }> = ({ el }) => {
  switch (el.type) {
    case "hook":
      return <Hook el={el} />;
    case "label":
      return <Label el={el} />;
    case "word":
      return <Word el={el} />;
    case "stamp":
      return <Stamp el={el} />;
    case "tag":
      return <Tag el={el} />;
    case "ring":
      return <Ring el={el} />;
    case "waves":
      return <Waves el={el} />;
    case "arrow":
      return <Arrow el={el} />;
    case "spot":
      return <Spot el={el} />;
    case "flash":
      return <Flash el={el} />;
    case "meter":
      return <Meter el={el} />;
    case "counter":
      return <Counter el={el} />;
    case "bars":
      return <Bars el={el} />;
    case "headline":
      return <Headline el={el} />;
    case "chips":
      return <Chips el={el} />;
    case "list":
      return <List el={el} />;
    case "cta":
      return <Cta el={el} />;
  }
};
