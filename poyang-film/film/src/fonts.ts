import {
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
} from "remotion";
import { FLOOD, POEM_INK, POEM_OPEN, TITLE } from "./copy";

const KAI_TEXT = [
  ...POEM_OPEN.cols,
  POEM_OPEN.by,
  ...POEM_INK.cols,
  ...FLOOD.cols,
  TITLE.sub,
  "·《》",
].join("");

let started = false;

export const loadFonts = () => {
  if (started) return;
  started = true;
  const handle = delayRender("Loading fonts");
  const face = async (
    family: string,
    file: string,
    desc: FontFaceDescriptors,
  ) => {
    const f = new FontFace(family, `url(${staticFile(file)})`, desc);
    await f.load();
    document.fonts.add(f);
  };
  (async () => {
    await Promise.all([
      face("NotoSerifSC", "fonts/NotoSerifSC-sub.woff2", { weight: "200 900" }),
      face("Cormorant", "fonts/Cormorant-VF.ttf", {
        weight: "300 700",
        style: "normal",
      }),
      face("Cormorant", "fonts/Cormorant-Italic-VF.ttf", {
        weight: "300 700",
        style: "italic",
      }),
    ]);
    // LXGW WenKai ships as unicode-range subsets: inject its CSS, then force-load the glyphs we use
    const css = await (
      await fetch(staticFile("fonts/lxgw/lxgwwenkai-light.css"))
    ).text();
    const style = document.createElement("style");
    style.textContent = css
      .replace(
        /url\('\.\/([^']+)'\)/g,
        (_m, f: string) => `url('${staticFile(`fonts/lxgw/${f}`)}')`,
      )
      .replace(/font-display:\s*swap;/g, "font-display: block;");
    document.head.appendChild(style);
    await document.fonts.load(`300 64px "LXGW WenKai"`, KAI_TEXT);
    await document.fonts.ready;
    continueRender(handle);
  })().catch((e) => cancelRender(e));
};
