"""Shared palette, type and helpers for the scene generators.

The scene HTML files in compositions/ are generated from tools/build.py; after
generation they are ordinary HyperFrames scenes and can be edited directly.
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EVENTS = json.load(open(os.path.join(ROOT, "score", "events.json")))

W, H = 1920, 1080
BPM = 120
BEAT = 0.5

C = {
    "plaster": "#ECE5D8", "plaster_lit": "#F4EFE6", "plaster_shade": "#D6CCBB", "plaster_dark": "#BDB09C",
    "shadow": "#3B302A", "ink": "#1E1A17",
    "rosa": "#E0607E", "rosa_dark": "#B8455F",
    "ochre": "#E3A73F", "ochre_dark": "#B47A22",
    "terra": "#C4572E", "terra_dark": "#8E3A1E",
    "sky": "#A9CCE0", "sky_dark": "#86AFC7",
    "pool": "#6FA6C8", "pool_dark": "#4F86A8",
    "night": "#1A2034", "facade": "#2E3550", "facade_dark": "#232941", "win_off": "#1F2537",
    "window": "#F2C46A", "window_dark": "#D6A54C",
    "moon": "#E9E2D0", "room": "#2A2421", "room_floor": "#211B18",
    "accent": "#E8452C",
}

FONTS = """
@font-face { font-family: 'FM Serif'; src: url('assets/fonts/NotoSerifSC-900.woff2') format('woff2'); font-weight: 900; font-display: block; }
@font-face { font-family: 'FM Serif'; src: url('assets/fonts/NotoSerifSC-500.woff2') format('woff2'); font-weight: 500; font-display: block; }
@font-face { font-family: 'FM Sans'; src: url('assets/fonts/Archivo-var-latin.woff2') format('woff2'); font-weight: 100 900; font-stretch: 62% 125%; font-display: block; }
"""

TYPE_CSS = """
.fm-glyph { display: inline-block; font-family: 'FM Serif', serif; font-weight: 900; line-height: 1; }
.fm-label { position: absolute; font-family: 'FM Sans', sans-serif; font-stretch: 125%; font-weight: 500; font-size: 28px;
            letter-spacing: 0.38em; text-transform: uppercase; line-height: 1; white-space: nowrap; }
.fm-title { position: absolute; white-space: nowrap; line-height: 1; }
.fm-svg { position: absolute; left: 0; top: 0; overflow: visible; }
"""

JS_HELPERS = """
  const glyphIn = (tl, sel, t, stagger) => tl.fromTo(sel, { opacity: 0, filter: 'blur(10px)' },
      { opacity: 1, filter: 'blur(0px)', duration: 0.14, ease: 'power2.out', stagger: stagger || 0.08 }, t);
  const blurOut = (tl, sel, t, stagger) => tl.to(sel, { opacity: 0, filter: 'blur(8px)', duration: 0.18,
      ease: 'power2.in', stagger: stagger || 0.04 }, t);
"""


def f(x):
    """Compact number formatting for SVG."""
    if abs(x - round(x)) < 1e-6:
        return str(int(round(x)))
    return f"{x:.2f}".rstrip("0").rstrip(".")


def rect(id_, x, y, w, h, fill, extra=""):
    i = f' id="{id_}"' if id_ else ""
    return f'<rect{i} x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" fill="{fill}" {extra}/>'


def poly(id_, pts, fill, extra=""):
    i = f' id="{id_}"' if id_ else ""
    p = " ".join(f"{f(a)},{f(b)}" for a, b in pts)
    return f'<polygon{i} points="{p}" fill="{fill}" {extra}/>'


def circle(id_, cx, cy, r, fill, extra=""):
    i = f' id="{id_}"' if id_ else ""
    return f'<circle{i} cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="{fill}" {extra}/>'


def title_block(prefix, glyphs, left, top, size, color, label=None, label_pos=None, label_color=None, sub=None):
    """A chapter title: big serif glyphs + an expanded-sans label. Returns html."""
    spans = "".join(f'<span id="{prefix}-g{i}" class="fm-glyph" style="opacity:0">{g}</span>' for i, g in enumerate(glyphs))
    html = (f'<div id="{prefix}-title" class="fm-title" style="left:{left}px;top:{top}px;font-size:{size}px;color:{color}">'
            f'{spans}</div>')
    if label:
        lx, ly = label_pos
        html += (f'<div id="{prefix}-label" class="fm-label" style="left:{lx}px;top:{ly}px;color:{label_color or color};opacity:0">'
                 f'{label}</div>')
    if sub:
        text, sx, sy, ssize = sub
        html += (f'<div id="{prefix}-sub" class="fm-title" style="left:{sx}px;top:{sy}px;font-family:\'FM Serif\',serif;'
                 f'font-weight:500;font-size:{ssize}px;letter-spacing:0.12em;color:{label_color or color};opacity:0">{text}</div>')
    if os.environ.get("FM_NO_TITLES"):
        html = f'<div style="display:none">{html}</div>'
    return html


def scene(cid, css, body, js, bg):
    return f"""<template>
  <style>
{FONTS}
{TYPE_CSS}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: {bg}; }}
{css}
  </style>
  <div id="root" data-composition-id="{cid}" data-width="{W}" data-height="{H}">
{body}
  </div>
  <script>
  (function () {{
{JS_HELPERS}
    const tl = gsap.timeline({{ paused: true }});
{js}
    window.__timelines["{cid}"] = tl;
  }})();
  </script>
</template>
"""


def write(name, html):
    path = os.path.join(ROOT, "compositions", name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as fh:
        fh.write(html)
    print("wrote", path, len(html), "bytes")


def staff_index(note):
    """Diatonic index from E4 = 0 (treble staff bottom line)."""
    letters = "CDEFGAB"
    name = note.rstrip("0123456789")
    octave = int(note[len(name):])
    letter = name[0]
    return (octave - 4) * 7 + letters.index(letter) - letters.index("E")
