export const FPS = 30;
export const W = 1920;
export const H = 1080;

export const C = {
  ink: "#0a0c0d",
  paper: "#efe9dd",
  dim: "rgba(239,233,221,0.70)",
  faint: "rgba(239,233,221,0.42)",
  hair: "rgba(239,233,221,0.30)",
  gold: "#cdae6f",
  red: "#a83a2c",
};

export const SERIF = '"NotoSerifSC", "Noto Serif SC", serif';
export const KAI = '"LXGW WenKai", "NotoSerifSC", serif';
export const LATIN = '"Cormorant", "Cormorant Garamond", serif';

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};
// gentle ease-in-out (sine) and expo-ish ease-out
export const sine = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(x));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** 0 before `at`, rises over `fin`, holds, falls over `fout` ending at `out`. */
export const windowed = (
  t: number,
  at: number,
  out: number,
  fin = 0.8,
  fout = 0.8,
) => Math.min(smooth((t - at) / fin), smooth((out - t) / fout));

export const INK_TEXT = "#15191a";
export const INK_DIM = "rgba(21,25,26,0.68)";
export const GOLD_DARK = "#8a6a32";

export const textShadow = "0 0 18px rgba(0,0,0,0.55), 0 0 2px rgba(0,0,0,0.35)";
