import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  BIRDS,
  CHAPTERS,
  CREDITS,
  FLOCK,
  HARMONY,
  INK,
  POEM_INK,
  POEM_OPEN,
  RETURN_NOTE,
  SIBERIAN_NOTE,
  WINTER_NOTE,
  Shot,
  TITLE,
} from "./copy";
import {
  C,
  FPS,
  KAI,
  LATIN,
  SERIF,
  clamp01,
  easeOut,
  lerp,
  smooth,
  textShadow,
  windowed,
} from "./lib";
import { Photo } from "./components/Photo";
import { MigrationMap } from "./components/MigrationMap";
import { SatelliteOverlay, SatelliteVideo } from "./components/Satellite";
import {
  Caption,
  Chapter,
  InkChars,
  Seal,
  SpeciesLabel,
  VerticalCols,
} from "./components/Text";
import { loadFonts } from "./fonts";

loadFonts();

const GOLDEN: Shot = {
  key: "golden_cranes",
  at: 8.2,
  out: 11.8,
  move: [0, 0.6, 1.0, 0, -0.8, 1.08],
};

const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <Img
    src={staticFile(`grain/g${String(frame % 12).padStart(2, "0")}.png`)}
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      mixBlendMode: "overlay",
      opacity: 0.07,
    }}
  />
);

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse 85% 85% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.07) 65%, rgba(0,0,0,0.18) 85%, rgba(0,0,0,0.3) 100%)",
    }}
  />
);

const Prologue: React.FC<{ t: number }> = ({ t }) => {
  if (t > 12.8) return null;
  const by = windowed(t, 4.6, 8.9, 1.4, 1.0);
  return (
    <>
      <VerticalCols
        cols={POEM_OPEN.cols}
        t={t}
        at={1.0}
        out={8.9}
        x={960}
        y={236}
        size={64}
        gap={1.9}
        step={0.17}
        colDelay={1.7}
      />
      <div
        style={{
          position: "absolute",
          left: 960 - 64 * 1.9 - 52,
          top: 236 + 7 * 64 * 1.32 - 238,
          writingMode: "vertical-rl",
          fontFamily: KAI,
          fontWeight: 300,
          fontSize: 23,
          letterSpacing: "0.22em",
          color: C.dim,
          opacity: by,
          textShadow,
        }}
      >
        {POEM_OPEN.by}
      </div>
    </>
  );
};

const InkPoem: React.FC<{ t: number }> = ({ t }) => {
  const n = windowed(t, POEM_INK.noteAt, POEM_INK.noteOut, 1.0, 0.8);
  return (
    <>
      <VerticalCols
        cols={POEM_INK.cols}
        t={t}
        at={POEM_INK.at}
        out={POEM_INK.out}
        x={1480}
        y={214}
        size={58}
        gap={1.95}
        step={0.16}
        colDelay={1.0}
      />
      {n > 0 && (
        <div
          style={{
            position: "absolute",
            right: 132,
            bottom: 118,
            textAlign: "right",
            opacity: n,
            textShadow,
          }}
        >
          <div
            style={{
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: 24,
              letterSpacing: "0.24em",
              color: C.paper,
            }}
          >
            {POEM_INK.note}
          </div>
          <div
            style={{
              fontFamily: LATIN,
              fontStyle: "italic",
              fontSize: 20,
              color: C.dim,
              marginTop: 6,
            }}
          >
            {POEM_INK.noteEn}
          </div>
        </div>
      )}
    </>
  );
};

const Title: React.FC<{ t: number }> = ({ t }) => {
  if (t < TITLE.at - 0.1) return null;
  const bg = smooth((t - TITLE.at) / 1.4);
  const out = smooth((TITLE.out - t) / 1.0);
  const sub = smooth((t - 111.3) / 1.0);
  const st = clamp01((t - TITLE.stamp) / 0.22);
  const en = smooth((t - 112.5) / 1.1);
  const en2 = smooth((t - 113.0) / 1.2);
  const line = easeOut((t - 111.2) / 1.4);
  return (
    <AbsoluteFill style={{ background: C.ink, opacity: bg }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 50% 45% at 50% 46%, rgba(205,174,111,0.085), transparent 72%)",
        }}
      />
      <AbsoluteFill
        style={{ alignItems: "center", justifyContent: "center", opacity: out }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: "translateY(-18px)",
          }}
        >
          <div
            style={{
              fontFamily: SERIF,
              fontWeight: 300,
              fontSize: 118,
              letterSpacing: "0.5em",
              paddingLeft: "0.5em",
              color: C.paper,
              lineHeight: 1,
              textShadow,
            }}
          >
            <InkChars
              text={TITLE.zh}
              t={t}
              start={110.55}
              step={0.28}
              dur={1.4}
              blur={14}
              rise={0}
            />
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 28,
              marginTop: 44,
              position: "relative",
            }}
          >
            <div
              style={{
                width: 90 * line,
                height: 1,
                background: C.gold,
                opacity: 0.8,
              }}
            />
            <div
              style={{
                fontFamily: KAI,
                fontWeight: 300,
                fontSize: 38,
                letterSpacing: "0.6em",
                paddingLeft: "0.6em",
                color: C.paper,
                opacity: sub,
              }}
            >
              {TITLE.sub}
            </div>
            <div
              style={{
                width: 90 * line,
                height: 1,
                background: C.gold,
                opacity: 0.8,
              }}
            />
            <div
              style={{
                position: "absolute",
                right: -92,
                top: "50%",
                marginTop: -27,
              }}
            >
              <Seal
                chars={TITLE.seal}
                size={54}
                opacity={st > 0 ? smooth(st * 1.4) * 0.95 : 0}
                scale={lerp(1.45, 1, easeOut(st))}
              />
            </div>
          </div>
          <div
            style={{
              marginTop: 64,
              fontFamily: LATIN,
              fontWeight: 500,
              fontSize: 22,
              letterSpacing: "0.66em",
              paddingLeft: "0.66em",
              color: C.paper,
              opacity: en,
            }}
          >
            {TITLE.en}
          </div>
          <div
            style={{
              marginTop: 14,
              fontFamily: LATIN,
              fontStyle: "italic",
              fontSize: 28,
              color: C.dim,
              opacity: en2,
            }}
          >
            {TITLE.enSub}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Credits: React.FC<{ t: number }> = ({ t }) => {
  const a = windowed(t, CREDITS.at + 0.2, 119.6, 0.9, 1.2);
  if (a <= 0) return null;
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", opacity: a }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "auto auto",
          columnGap: 40,
          rowGap: 18,
          alignItems: "baseline",
        }}
      >
        {CREDITS.lines.map(([k, v]) => (
          <React.Fragment key={k}>
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 300,
                fontSize: 16,
                letterSpacing: "0.28em",
                color: C.gold,
                textAlign: "right",
              }}
            >
              {k}
            </div>
            <div
              style={{
                fontFamily: `${LATIN}, ${SERIF}`,
                fontSize: 19,
                color: C.dim,
                letterSpacing: "0.02em",
              }}
            >
              {v}
            </div>
          </React.Fragment>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="seal-rough">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves={2}
            seed={3}
          />
          <feDisplacementMap in="SourceGraphic" scale={2.6} />
        </filter>
      </svg>
      <Audio src={staticFile("audio/soundtrack.wav")} />

      {/* ---------------- picture ---------------- */}
      <SatelliteVideo />
      <Photo shot={GOLDEN} t={t} dissolve={1.6} fadeOut={1.6} />
      <MigrationMap t={t} />
      {BIRDS.map((s, i) => (
        <Photo
          key={s.key}
          shot={s}
          t={t}
          dissolve={i === 0 ? 2.0 : 1.2}
          scrim={s.tone === "light" ? 0 : (s.scrim ?? 0.55)}
        />
      ))}
      {INK.map((s, i) => (
        <Photo
          key={s.key}
          shot={s}
          t={t}
          dissolve={i === 0 ? 1.6 : 1.4}
          scrim={s.scrim ?? 0.42}
        />
      ))}
      <Photo shot={FLOCK} t={t} dissolve={1.4} fadeOut={1.4} scrim={0.75} />

      {/* ---------------- words ---------------- */}
      <Prologue t={t} />
      <SatelliteOverlay t={t} />
      {BIRDS.filter((s) => s.zh).map((s) => (
        <SpeciesLabel
          key={s.key}
          t={t}
          at={s.at + 0.8}
          out={s.out - 0.35}
          zh={s.zh!}
          latin={s.latin!}
          en={s.en!}
          tone={s.tone}
          align={s.labelPos === "right" ? "right" : "left"}
        />
      ))}
      <Caption
        cap={SIBERIAN_NOTE}
        t={t}
        align="right"
        size={38}
        backing={0.42}
      />
      <Caption
        cap={WINTER_NOTE}
        t={t}
        align="right"
        size={38}
        backing={0.42}
      />
      <InkPoem t={t} />
      <Caption cap={HARMONY} t={t} size={40} backing={0.3} />
      <Caption cap={RETURN_NOTE} t={t} size={40} backing={0.55} />
      {CHAPTERS.map((c) => (
        <Chapter key={c.num} t={t} {...c} />
      ))}
      <Title t={t} />
      <Credits t={t} />

      {/* ---------------- film ---------------- */}
      <Vignette />
      <Grain frame={frame} />
    </AbsoluteFill>
  );
};
