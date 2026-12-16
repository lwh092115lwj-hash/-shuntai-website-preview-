import React, { useMemo } from "react";
import map from "../data/map.json";
import { MIGRATION } from "../copy";
import {
  C,
  LATIN,
  SERIF,
  clamp01,
  lerp,
  sine,
  smooth,
  textShadow,
} from "../lib";
import { Caption } from "./Text";

type Route = (typeof map.routes)[number];
type P = [number, number];

const bez = (r: Route, u: number): P => {
  const a = (1 - u) * (1 - u),
    b = 2 * u * (1 - u),
    c = u * u;
  return [
    a * r.start[0] + b * r.ctrl[0] + c * r.end[0],
    a * r.start[1] + b * r.ctrl[1] + c * r.end[1],
  ];
};

/** arc-length lookup so the comet head sits exactly at the end of the dashed stroke */
const makeLut = (r: Route) => {
  const n = 96;
  const pts = Array.from({ length: n + 1 }, (_, i) => bez(r, i / n));
  const acc = [0];
  for (let i = 1; i <= n; i++)
    acc.push(
      acc[i - 1] +
        Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]),
    );
  const L = acc[n];
  return {
    L,
    at: (f: number): P => {
      const s = clamp01(f) * L;
      let i = 1;
      while (i < n && acc[i] < s) i++;
      const u = (s - acc[i - 1]) / Math.max(1e-6, acc[i] - acc[i - 1]);
      return [
        lerp(pts[i - 1][0], pts[i][0], u),
        lerp(pts[i - 1][1], pts[i][1], u),
      ];
    },
  };
};

const T_IN = 43.6; // map starts emerging; fully opaque by 44.8, before the satellite clip ends at 45.0
const ZOOM_END = 48.4;
const DRAW0 = 46.9;
const DRAW_STEP = 0.42;
const DRAW_DUR = 3.3;

// label placement per route start: dx, dy, anchor
const LABEL: Record<string, [number, number, "l" | "r"]> = {
  siberian_crane: [-12, -10, "r"],
  tundra_swan: [12, -4, "l"],
  bean_goose: [-12, 4, "r"],
  common_crane: [-12, 2, "r"],
  swan_goose: [12, 2, "l"],
  oriental_stork: [12, 4, "l"],
};

export const MigrationMap: React.FC<{ t: number }> = ({ t }) => {
  const luts = useMemo(() => map.routes.map(makeLut), []);
  if (t < T_IN || t > 57) return null;

  const zu = sine((t - T_IN) / (ZOOM_END - T_IN));
  const z = lerp(2.7, 1, zu);
  const P0 = map.poyang as P;
  const S: P = [lerp(960, P0[0], zu), lerp(560, P0[1], zu)];
  const T: P = [S[0] - z * P0[0], S[1] - z * P0[1]];
  const scr = (p: number[]): P => [T[0] + z * p[0], T[1] + z * p[1]];
  const sw = (w: number) => w / z;

  const appear = smooth((t - T_IN) / 1.2);
  const geo = smooth((t - 45.6) / 1.6);
  const pulseOn = smooth((t - 45.4) / 0.8);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: appear,
        background: C.ink,
      }}
    >
      {/* faint warm light behind the continent */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 60% 55% at ${(S[0] / 19.2).toFixed(2)}% ${(S[1] / 10.8).toFixed(2)}%, rgba(205,174,111,0.07), transparent 70%)`,
        }}
      />
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={3} />
          </filter>
        </defs>
        <g transform={`translate(${T[0]},${T[1]}) scale(${z})`}>
          {map.graticule.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke="rgba(239,233,221,0.06)"
              strokeWidth={sw(1)}
              strokeDasharray={`${sw(2)} ${sw(5)}`}
            />
          ))}
          {map.land.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="rgba(239,233,221,0.035)"
              stroke="rgba(239,233,221,0.34)"
              strokeWidth={sw(0.9)}
              strokeLinejoin="round"
            />
          ))}
          {map.rivers.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke="rgba(150,184,192,0.32)"
              strokeWidth={sw(0.9)}
              strokeLinecap="round"
            />
          ))}
          {map.lakes.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="rgba(150,184,192,0.14)"
              stroke="rgba(150,184,192,0.45)"
              strokeWidth={sw(0.8)}
            />
          ))}
          {map.routes.map((r, i) => {
            const { L } = luts[i];
            const main = i === 0;
            const f = sine((t - DRAW0 - i * DRAW_STEP) / DRAW_DUR);
            if (f <= 0) return null;
            const tail = 0.16;
            const a = Math.max(0, f - tail) * L,
              b = f * L;
            return (
              <g key={r.id}>
                <path
                  d={r.d}
                  fill="none"
                  stroke={C.gold}
                  strokeOpacity={main ? 0.85 : 0.42}
                  strokeWidth={sw(main ? 1.8 : 1.1)}
                  strokeLinecap="round"
                  strokeDasharray={`${L} ${L}`}
                  strokeDashoffset={L * (1 - f)}
                />
                {f < 1 && (
                  <path
                    d={r.d}
                    fill="none"
                    stroke="#f4dfae"
                    strokeOpacity={0.9 * (1 - smooth((f - 0.9) / 0.1))}
                    strokeWidth={sw(main ? 3.2 : 2.4)}
                    strokeLinecap="round"
                    strokeDasharray={`0 ${a} ${b - a} ${L * 2}`}
                    filter="url(#glow)"
                  />
                )}
              </g>
            );
          })}
        </g>
        {/* comet heads + start dots in screen space so they stay crisp */}
        {map.routes.map((r, i) => {
          const f = sine((t - DRAW0 - i * DRAW_STEP) / DRAW_DUR);
          const s0 = scr(r.start);
          const startOn = smooth((t - DRAW0 - i * DRAW_STEP + 0.3) / 0.6);
          const [hx, hy] = scr(luts[i].at(f));
          const headA = f > 0 ? 1 - smooth((f - 0.92) / 0.08) : 0;
          return (
            <g key={r.id}>
              <circle
                cx={s0[0]}
                cy={s0[1]}
                r={2.6}
                fill={C.gold}
                opacity={0.8 * startOn}
              />
              <circle
                cx={hx}
                cy={hy}
                r={9}
                fill="#f4dfae"
                opacity={0.22 * headA}
                filter="url(#glow)"
              />
              <circle cx={hx} cy={hy} r={2.6} fill="#fff6e2" opacity={headA} />
            </g>
          );
        })}
        {/* Poyang: a slow ripple, like a stone dropped in still water */}
        {[0, 1, 2].map((k) => {
          const ph = ((((t - 45.4) / 2.4 + k / 3) % 1) + 1) % 1;
          const [px, py] = scr(P0);
          return (
            <circle
              key={k}
              cx={px}
              cy={py}
              r={4 + ph * 34}
              fill="none"
              stroke={C.gold}
              strokeWidth={1}
              opacity={pulseOn * 0.55 * (1 - ph) * (t > 45.4 ? 1 : 0)}
            />
          );
        })}
        <circle
          cx={scr(P0)[0]}
          cy={scr(P0)[1]}
          r={4}
          fill="#f4dfae"
          opacity={pulseOn}
        />
      </svg>

      {/* labels */}
      {map.regions.map((g) => {
        const [x, y] = scr(g.xy);
        return (
          <div
            key={g.en}
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: "translate(-50%,-50%)",
              textAlign: "center",
              opacity: geo * 0.5,
              color: C.paper,
              whiteSpace: "nowrap",
            }}
          >
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 300,
                fontSize: 17,
                letterSpacing: "0.55em",
              }}
            >
              {g.zh}
            </div>
            <div
              style={{
                fontFamily: LATIN,
                fontWeight: 500,
                fontSize: 10.5,
                letterSpacing: "0.45em",
                marginTop: 3,
              }}
            >
              {g.en}
            </div>
          </div>
        );
      })}
      {map.routes.map((r, i) => {
        const on = smooth((t - DRAW0 - i * DRAW_STEP) / 0.9);
        const [dx, dy, anc] = LABEL[r.id];
        const [x, y] = scr(r.start);
        const main = i === 0;
        return (
          <div
            key={r.id}
            style={{
              position: "absolute",
              left: x + dx,
              top: y + dy,
              transform: `translate(${anc === "r" ? "-100%" : "0"},-50%)`,
              textAlign: anc === "r" ? "right" : "left",
              opacity: on * (main ? 1 : 0.78),
              whiteSpace: "nowrap",
              textShadow,
            }}
          >
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 400,
                fontSize: main ? 22 : 18,
                letterSpacing: "0.2em",
                color: main ? "#f4dfae" : C.paper,
              }}
            >
              {r.zh}
            </div>
            <div
              style={{
                fontFamily: LATIN,
                fontStyle: "italic",
                fontSize: main ? 17 : 15,
                color: C.dim,
              }}
            >
              {r.en}
            </div>
            {main && (
              <div
                style={{
                  fontFamily: SERIF,
                  fontWeight: 300,
                  fontSize: 14,
                  letterSpacing: "0.18em",
                  color: C.gold,
                  marginTop: 4,
                }}
              >
                约5000公里{" "}
                <span
                  style={{
                    fontFamily: LATIN,
                    fontSize: 14,
                    letterSpacing: "0.1em",
                  }}
                >
                  · ≈ 5,000 KM
                </span>
              </div>
            )}
          </div>
        );
      })}
      {(() => {
        const [x, y] = scr(P0);
        return (
          <div
            style={{
              position: "absolute",
              left: x + 18,
              top: y + 8,
              opacity: pulseOn,
              whiteSpace: "nowrap",
              textShadow,
            }}
          >
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 400,
                fontSize: 22,
                letterSpacing: "0.3em",
                color: "#f4dfae",
              }}
            >
              鄱阳湖
            </div>
            <div
              style={{
                fontFamily: LATIN,
                fontWeight: 600,
                fontSize: 11,
                letterSpacing: "0.42em",
                color: C.dim,
                marginTop: 3,
              }}
            >
              POYANG LAKE
            </div>
          </div>
        );
      })()}
      <div style={{ position: "absolute", left: 1196, top: 400, width: 720 }}>
        <Caption cap={{ ...MIGRATION, pos: "free" }} t={t} size={36} />
      </div>
    </div>
  );
};
