import React from "react";
import { Img, staticFile } from "remotion";
import { Shot } from "../copy";
import { clamp01, lerp, smooth } from "../lib";

/**
 * A still treated as a slow camera move. The dissolve is centred on `at` (a bar line);
 * the shot stays opaque until the next one has fully covered it, unless `fadeOut` is given.
 */
export const Photo: React.FC<{
  shot: Shot;
  t: number;
  dissolve?: number;
  fadeOut?: number;
  tail?: number;
  scrim?: number;
}> = ({ shot, t, dissolve = 1.2, fadeOut, tail = 0.8, scrim = 0 }) => {
  const a = shot.at - dissolve / 2;
  const b = shot.out + (fadeOut ?? dissolve) / 2;
  if (t < a || t > b + tail) return null;
  const fin = smooth((t - a) / dissolve);
  const fo = fadeOut ? smooth((shot.out + fadeOut / 2 - t) / fadeOut) : 1;
  const p = clamp01((t - a) / (b - a));
  const [x0, y0, s0, x1, y1, s1] = shot.move;
  const x = lerp(x0, x1, p),
    y = lerp(y0, y1, p),
    s = lerp(s0, s1, p);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: fin * fo,
        overflow: "hidden",
      }}
    >
      <Img
        src={staticFile(`photos/${shot.key}.jpg`)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${x}%, ${y}%) scale(${s})`,
          filter:
            shot.grade === "ink"
              ? "contrast(1.04) brightness(1.03)"
              : undefined,
        }}
      />
      {scrim > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(to top, rgba(10,12,13,${scrim}) 0%, rgba(10,12,13,0) 36%)`,
          }}
        />
      )}
    </div>
  );
};
