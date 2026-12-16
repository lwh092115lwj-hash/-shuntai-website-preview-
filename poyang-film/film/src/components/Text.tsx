import React from "react";
import { Cap } from "../copy";
import {
  C,
  GOLD_DARK,
  INK_DIM,
  INK_TEXT,
  KAI,
  LATIN,
  SERIF,
  clamp01,
  smooth,
  textShadow,
  windowed,
} from "../lib";

const palette = (tone?: "light") =>
  tone === "light"
    ? {
        fg: INK_TEXT,
        dim: INK_DIM,
        gold: GOLD_DARK,
        shadow: "0 0 14px rgba(255,255,255,0.35)",
      }
    : { fg: C.paper, dim: C.dim, gold: C.gold, shadow: textShadow };

/** Characters appear one by one like ink settling: fade + de-blur + small drift. */
export const InkChars: React.FC<{
  text: string;
  t: number;
  start: number;
  step?: number;
  dur?: number;
  blur?: number;
  rise?: number;
  style?: React.CSSProperties;
}> = ({
  text,
  t,
  start,
  step = 0.05,
  dur = 0.8,
  blur = 6,
  rise = 8,
  style,
}) => {
  const chars = Array.from(text);
  return (
    <span style={style}>
      {chars.map((ch, i) => {
        const u = smooth((t - start - i * step) / dur);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: u,
              filter: u < 1 ? `blur(${(1 - u) * blur}px)` : undefined,
              transform: `translateY(${(1 - u) * rise}px)`,
              whiteSpace: "pre",
            }}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
};

/** Soft shade behind type laid over a busy photograph. Render first; wrap the type in position:relative. */
const Backing: React.FC<{ k: number; padX?: number; padY?: number }> = ({
  k,
  padX = 150,
  padY = 90,
}) => (
  <div
    style={{
      position: "absolute",
      left: -padX,
      right: -padX,
      top: -padY,
      bottom: -padY,
      background: `radial-gradient(closest-side, rgba(10,12,13,${k}), rgba(10,12,13,${k * 0.55}) 45%, rgba(10,12,13,0))`,
    }}
  />
);

/** Exit envelope shared by text blocks: opacity + soft blur as it leaves. */
const exitStyle = (t: number, out: number, fout = 0.7): React.CSSProperties => {
  const e = smooth((out - t) / fout);
  return { opacity: e, filter: e < 1 ? `blur(${(1 - e) * 5}px)` : undefined };
};

export const Caption: React.FC<{
  cap: Cap;
  t: number;
  align?: "left" | "right";
  size?: number;
  backing?: number;
  tone?: "light";
}> = ({ cap, t, align = "left", size = 44, backing = 0, tone }) => {
  if (t < cap.at - 0.1 || t > cap.out + 0.1) return null;
  const P = palette(tone);
  // each Chinese line starts on its own cue (narration-synced) or follows the previous one
  let acc = 0;
  const starts = cap.zh.map((line, li) => {
    const s = cap.lines?.[li] ?? cap.at + acc * 0.05 + li * 0.25;
    acc += line.length;
    return s;
  });
  const paired = cap.lines && cap.en.length === cap.zh.length;
  const enStart = (i: number) =>
    paired
      ? starts[i] + cap.zh[i].length * 0.05 + 0.35
      : cap.at + cap.zh.join("").length * 0.05 + 0.35;
  const pos: React.CSSProperties =
    cap.pos === "free"
      ? { position: "relative" }
      : cap.pos === "bottom"
        ? {
            left: align === "left" ? 132 : undefined,
            right: align === "right" ? 132 : undefined,
            bottom: 118,
          }
        : { left: 132, top: "50%", transform: "translateY(-50%)" };
  return (
    <div
      style={{
        position: "absolute",
        ...pos,
        textAlign: align,
        ...exitStyle(t, cap.out),
      }}
    >
      {backing > 0 && <Backing k={backing} />}
      <div style={{ position: "relative" }}>
        {cap.zh.map((line, li) => {
          const s = starts[li];
          return (
            <div
              key={li}
              style={{
                fontFamily: SERIF,
                fontWeight: 400,
                fontSize: size,
                letterSpacing: "0.16em",
                lineHeight: 1.62,
                color: P.fg,
                textShadow: P.shadow,
              }}
            >
              <InkChars text={line} t={t} start={s} />
            </div>
          );
        })}
        <div
          style={{
            marginTop: 16,
            fontFamily: LATIN,
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: size * 0.6,
            lineHeight: 1.32,
            color: P.dim,
            textShadow: P.shadow,
          }}
        >
          {cap.en.map((l, i) => {
            const u = smooth((t - enStart(i)) / 1.1);
            return (
              <div
                key={i}
                style={{
                  opacity: u,
                  letterSpacing: `${0.02 + (1 - u) * 0.04}em`,
                }}
              >
                {l}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** Vertical columns, read right-to-left, written with the Kai face. */
export const VerticalCols: React.FC<{
  cols: string[];
  t: number;
  at: number;
  out: number;
  x: number; // centre x of the column group
  y: number; // top y
  size?: number;
  gap?: number;
  step?: number;
  colDelay?: number;
  color?: string;
}> = ({
  cols,
  t,
  at,
  out,
  x,
  y,
  size = 64,
  gap = 1.9,
  step = 0.13,
  colDelay,
  color = C.paper,
}) => {
  if (t < at - 0.1 || t > out + 0.1) return null;
  const n = cols.length;
  const pitch = size * gap;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: "100%",
        height: "100%",
        ...exitStyle(t, out, 1.0),
      }}
    >
      {cols.map((col, i) => {
        const cx = x + ((n - 1) / 2 - i) * pitch; // first column on the right
        const start =
          at + i * (colDelay ?? Array.from(col).length * step + 0.25);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx - size / 2,
              top: y,
              width: size,
              writingMode: "vertical-rl",
              fontFamily: KAI,
              fontWeight: 300,
              fontSize: size,
              letterSpacing: "0.32em",
              lineHeight: 1,
              color,
              textShadow,
            }}
          >
            <InkChars
              text={col}
              t={t}
              start={start}
              step={step}
              dur={1.1}
              blur={10}
              rise={0}
            />
          </div>
        );
      })}
    </div>
  );
};

/** A small square seal with carved-looking white characters. */
export const Seal: React.FC<{
  chars: string[];
  size: number;
  opacity?: number;
  scale?: number;
}> = ({ chars, size, opacity = 1, scale = 1 }) => (
  <div
    style={{
      width: size,
      height: size,
      background: C.red,
      opacity,
      transform: `scale(${scale})`,
      borderRadius: size * 0.06,
      display: "flex",
      flexDirection: "row-reverse",
      alignItems: "center",
      justifyContent: "center",
      gap: size * 0.02,
      filter: "url(#seal-rough)",
      boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.12)",
    }}
  >
    {chars.map((c, i) => (
      <div
        key={i}
        style={{
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: size * 0.4,
          lineHeight: 1,
          color: "#f3e8dc",
          writingMode: "vertical-rl",
        }}
      >
        {c}
      </div>
    ))}
  </div>
);

export const Chapter: React.FC<{
  t: number;
  at: number;
  out: number;
  num: string;
  word: string;
  en: string;
  pos: "top" | "bottom";
  tone?: "light";
  backing?: number;
}> = ({ t, at, out, num, word, en, pos, tone, backing = 0 }) => {
  const P = palette(tone);
  if (t < at - 0.1 || t > out + 0.1) return null;
  const line = smooth((t - at - 0.35) / 0.9);
  const enU = smooth((t - at - 1.0) / 0.9);
  return (
    <div
      style={{
        position: "absolute",
        left: 132,
        ...(pos === "top" ? { top: 132 } : { bottom: 132 }),
        display: "flex",
        alignItems: "center",
        gap: 28,
        ...exitStyle(t, out, 0.9),
      }}
    >
      {backing > 0 && <Backing k={backing} padX={140} padY={80} />}
      <div
        style={{
          position: "relative",
          fontFamily: SERIF,
          fontWeight: 400,
          fontSize: 25,
          letterSpacing: "0.4em",
          color: P.dim,
          textShadow: P.shadow,
        }}
      >
        <InkChars text={num} t={t} start={at} step={0.12} />
      </div>
      <div
        style={{
          position: "relative",
          width: 60 * line,
          height: 1,
          background: P.gold,
          opacity: 0.9,
        }}
      />
      <div
        style={{
          position: "relative",
          fontFamily: SERIF,
          fontWeight: 300,
          fontSize: 66,
          color: P.fg,
          textShadow: P.shadow,
          lineHeight: 1,
        }}
      >
        <InkChars
          text={word}
          t={t}
          start={at + 0.5}
          dur={1.2}
          blur={12}
          rise={0}
        />
      </div>
      <div
        style={{
          position: "relative",
          fontFamily: LATIN,
          fontWeight: 600,
          fontSize: 18,
          letterSpacing: "0.42em",
          color: P.dim,
          opacity: enU,
          textShadow: P.shadow,
          marginLeft: 6,
        }}
      >
        {en}
      </div>
    </div>
  );
};

export const SpeciesLabel: React.FC<{
  t: number;
  at: number;
  out: number;
  zh: string;
  latin: string;
  en: string;
  tone?: "light";
  align?: "left" | "right";
}> = ({ t, at, out, zh, latin, en, tone, align = "left" }) => {
  const P = palette(tone);
  const R = align === "right";
  const rel: React.CSSProperties = { position: "relative" };
  if (t < at - 0.1 || t > out + 0.1) return null;
  const line = smooth((t - at - 0.2) / 0.9);
  const lat = smooth((t - at - 0.55) / 0.9);
  return (
    <div
      style={{
        position: "absolute",
        ...(R ? { right: 132 } : { left: 132 }),
        bottom: 116,
        textAlign: align,
        ...exitStyle(t, out, 0.6),
      }}
    >
      {tone !== "light" && <Backing k={0.5} padX={130} padY={70} />}
      <div
        style={{
          ...rel,
          fontFamily: SERIF,
          fontWeight: 400,
          fontSize: 40,
          letterSpacing: "0.28em",
          color: P.fg,
          textShadow: P.shadow,
        }}
      >
        <InkChars text={zh} t={t} start={at} step={0.1} />
      </div>
      <div
        style={{
          ...rel,
          width: 64 * line,
          height: 1,
          background: P.gold,
          margin: R ? "14px 0 14px auto" : "14px 0 14px 2px",
          opacity: 0.9,
        }}
      />
      <div
        style={{
          ...rel,
          opacity: lat,
          transform: `translateX(${(1 - lat) * (R ? 6 : -6)}px)`,
        }}
      >
        <div
          style={{
            fontFamily: LATIN,
            fontStyle: "italic",
            fontSize: 28,
            color: P.fg,
            textShadow: P.shadow,
            letterSpacing: "0.02em",
          }}
        >
          {latin}
        </div>
        <div
          style={{
            fontFamily: LATIN,
            fontWeight: 600,
            fontSize: 14.5,
            letterSpacing: "0.38em",
            color: P.dim,
            marginTop: 6,
            textShadow: P.shadow,
          }}
        >
          {en.toUpperCase()}
        </div>
      </div>
    </div>
  );
};

export const fadeInOut = windowed;
export const prog = (t: number, a: number, b: number) =>
  clamp01((t - a) / (b - a));
