import React from "react";
import { OffthreadVideo, Sequence, staticFile } from "remotion";
import cam from "../data/sat_camera.json";
import { FLOOD, SAT_CAPTIONS } from "../copy";
import {
  C,
  FPS,
  LATIN,
  SERIF,
  clamp01,
  smooth,
  textShadow,
  windowed,
} from "../lib";
import { Caption, VerticalCols } from "./Text";

const T0 = cam.t0; // 11.0
const T1 = T0 + cam.cams.length / FPS; // 45.0

export const SatelliteVideo: React.FC = () => (
  <Sequence
    from={Math.round(T0 * FPS)}
    durationInFrames={cam.cams.length}
    name="Sentinel-2"
  >
    <OffthreadVideo src={staticFile("sat.mp4")} muted />
  </Sequence>
);

const GeoLabels: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.round((t - T0) * FPS);
  if (k < 0 || k >= cam.cams.length) return null;
  const [, , mpp, cx, cy] = cam.cams[k];
  const s = mpp / cam.res;
  return (
    <>
      {cam.labels.map((L) => {
        const a = windowed(t, L.t0, L.t1, 0.9, 0.9);
        if (a <= 0) return null;
        const x = cam.w / 2 + (L.px - cx) / s;
        const y = cam.h / 2 + (L.py - cy) / s;
        const lead = 34 * smooth((t - L.t0) / 1.0);
        return (
          <div
            key={L.id}
            style={{ position: "absolute", left: x, top: y, opacity: a }}
          >
            <div
              style={{
                position: "absolute",
                left: -4,
                top: -4,
                width: 8,
                height: 8,
                borderRadius: 4,
                border: `1px solid ${C.paper}`,
                boxShadow: "0 0 6px rgba(0,0,0,0.6)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 4,
                top: -0.5,
                width: lead,
                height: 1,
                background: C.paper,
                opacity: 0.75,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 46,
                top: -17,
                whiteSpace: "nowrap",
                textShadow,
              }}
            >
              <div
                style={{
                  fontFamily: SERIF,
                  fontWeight: 400,
                  fontSize: 26,
                  letterSpacing: "0.3em",
                  color: C.paper,
                }}
              >
                {L.zh}
              </div>
              <div
                style={{
                  fontFamily: LATIN,
                  fontWeight: 600,
                  fontSize: 13,
                  letterSpacing: "0.42em",
                  color: C.dim,
                  marginTop: 2,
                }}
              >
                {L.en}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};

/** top-right: honest note of what we are looking at — two Sentinel-2 dates blended */
const WaterHud: React.FC<{ t: number }> = ({ t }) => {
  const a = windowed(t, 26.4, 34.6, 1.0, 1.0);
  if (a <= 0) return null;
  const r = smooth((t - 28.4) / 4.4); // same curve as the renderer's recede
  const row = (date: string, zh: string, en: string, o: number) => (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: 14,
        opacity: o,
        height: 34,
      }}
    >
      <span
        style={{
          fontFamily: LATIN,
          fontWeight: 500,
          fontSize: 24,
          letterSpacing: "0.12em",
          color: C.paper,
        }}
      >
        {date}
      </span>
      <span
        style={{
          fontFamily: SERIF,
          fontWeight: 400,
          fontSize: 19,
          letterSpacing: "0.24em",
          color: C.paper,
        }}
      >
        {zh}
      </span>
      <span
        style={{
          fontFamily: LATIN,
          fontWeight: 600,
          fontSize: 11,
          letterSpacing: "0.36em",
          color: C.dim,
          width: 104,
          textAlign: "left",
        }}
      >
        {en}
      </span>
    </div>
  );
  return (
    <div
      style={{
        position: "absolute",
        left: 132,
        top: 124,
        opacity: a,
        textShadow,
      }}
    >
      <div
        style={{
          fontFamily: LATIN,
          fontWeight: 600,
          fontSize: 11.5,
          letterSpacing: "0.42em",
          color: C.dim,
          marginBottom: 12,
        }}
      >
        SENTINEL-2{" "}
        <span
          style={{ fontFamily: SERIF, fontWeight: 300, letterSpacing: "0.3em" }}
        >
          哨兵二号卫星
        </span>
      </div>
      {row("2020 · 10", "高水位", "HIGH WATER", 0.35 + 0.65 * (1 - r))}
      {row("2024 · 12", "枯水期", "LOW WATER", 0.35 + 0.65 * r)}
      <div
        style={{
          position: "relative",
          width: 300,
          height: 1,
          background: C.hair,
          marginTop: 12,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            height: 1,
            width: 300 * r,
            background: C.gold,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 300 * r - 3,
            top: -3,
            width: 7,
            height: 7,
            borderRadius: 4,
            background: C.gold,
            opacity: clamp01(r * 20),
          }}
        />
      </div>
    </div>
  );
};

export const SatelliteOverlay: React.FC<{ t: number }> = ({ t }) => {
  if (t < T0 || t > T1 + 0.2) return null;
  const scrim = windowed(t, T0, T1, 1.5, 1.0);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: scrim,
          background:
            "linear-gradient(to top, rgba(10,12,13,0.62) 0%, rgba(10,12,13,0.0) 38%), linear-gradient(to right, rgba(10,12,13,0.45) 0%, rgba(10,12,13,0) 42%)",
        }}
      />
      <GeoLabels t={t} />
      <WaterHud t={t} />
      {SAT_CAPTIONS.map((c, i) => (
        <Caption key={i} cap={c} t={t} />
      ))}
      <VerticalCols
        cols={FLOOD.cols}
        t={t}
        at={FLOOD.at}
        out={FLOOD.out}
        x={420}
        y={282}
        size={84}
        gap={1.95}
        step={0.14}
        colDelay={2.1}
      />
      {(() => {
        const u = windowed(t, FLOOD.at + 3.0, FLOOD.out, 1.2, 1.0);
        return (
          <div
            style={{
              position: "absolute",
              left: 420,
              top: 790,
              transform: "translateX(-50%)",
              whiteSpace: "nowrap",
              fontFamily: LATIN,
              fontStyle: "italic",
              fontSize: 27,
              color: C.dim,
              opacity: u,
              textShadow,
            }}
          >
            {FLOOD.en}
          </div>
        );
      })()}
    </div>
  );
};
