"""Root composition: scene hosts, the score, sound effects and the paper grain."""
import os
import numpy as np
from common import ROOT, C, W, H, FONTS

SCENES = [  # id, start, duration
    ("intro", 0, 8), ("rhythm", 8, 8), ("scale", 16, 8), ("montage", 24, 8), ("light", 32, 4),
    ("harmony", 36, 16), ("nocturne", 52, 8), ("finale", 60, 8), ("outro", 68, 6),
]
LENGTH = 74

# whooshes on the two seams that move fast (bundled Pixabay SFX, see assets/audio/CREDITS.md)
SFX = [
    ("sfx-whip", "assets/audio/whoosh.mp3", 7.50, 0.55),
    ("sfx-dive", "assets/audio/whoosh.mp3", 23.42, 0.45),
    ("sfx-zoom", "assets/audio/whoosh.mp3", 51.48, 0.4),
]


def grain_png():
    from PIL import Image
    rng = np.random.default_rng(3)
    n = rng.normal(128, 34, (512, 512)).clip(0, 255).astype(np.uint8)
    os.makedirs(os.path.join(ROOT, "assets", "img"), exist_ok=True)
    Image.fromarray(n, "L").save(os.path.join(ROOT, "assets", "img", "grain.png"), optimize=True)


def build(only=None):
    scenes = [s for s in SCENES if (only is None or s[0] in only)]
    hosts = "\n".join(
        f'      <div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" '
        f'data-start="{st}" data-duration="{du}" data-track-index="1" data-track-kind="graphics" '
        f'data-width="{W}" data-height="{H}"></div>'
        for sid, st, du in scenes)
    sfx = "\n".join(
        f'      <audio id="{i}" class="clip" src="{src}" data-start="{st}" data-duration="0.57" data-track-index="11" data-volume="{v}"></audio>'
        for i, src, st, v in SFX)
    steps = int(LENGTH * 15)
    html = f"""<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <title>凝固的音乐 · Frozen Music</title>
    <script src="assets/lib/gsap.min.js"></script>
    <style>
{FONTS}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: {W}px; height: {H}px; overflow: hidden; background: {C["plaster"]}; }}
      #root {{ position: relative; width: {W}px; height: {H}px; overflow: hidden; }}
      #ground {{ position: absolute; inset: 0; background: {C["plaster"]}; }}
      #grain {{ position: absolute; inset: 0; z-index: 50; pointer-events: none; background-image: url('assets/img/grain.png');
               background-size: 512px 512px; mix-blend-mode: soft-light; opacity: 0.34; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{LENGTH}" data-width="{W}" data-height="{H}">
      <div id="ground"></div>
{hosts}
      <div id="grain" class="clip" data-start="0" data-duration="{LENGTH}" data-track-index="2" data-track-kind="graphics" data-layout-ignore></div>
      <audio id="score" class="clip" src="assets/audio/score.m4a" data-start="0" data-duration="{LENGTH}" data-track-index="10" data-volume="1"></audio>
{sfx}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      // paper grain: a new offset every 2 frames (stepped, so every frame is a pure function of time)
      tl.fromTo('#grain', {{ backgroundPosition: '0px 0px' }},
        {{ backgroundPosition: '{-337 * steps}px {-211 * steps}px', duration: {LENGTH}, ease: 'steps({steps})' }}, 0);
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
"""
    with open(os.path.join(ROOT, "index.html"), "w") as fh:
        fh.write(html)
    print("wrote index.html with", [s[0] for s in scenes])


if __name__ == "__main__":
    import sys
    grain_png()
    build(sys.argv[1].split(",") if len(sys.argv) > 1 else None)
