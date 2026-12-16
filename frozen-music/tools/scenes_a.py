"""Scenes 1-3: intro (LINE), rhythm (RHYTHM), scale (SCALE)."""
import math
from common import C, W, H, f, rect, poly, circle, title_block, scene, write, EVENTS


# ------------------------------------------------------------------ 01 intro  (0-8 s)
def intro():
    LY = 700           # the pen line / wall coping
    X0, X1 = 200, 1720
    P0 = 0.12          # line already 12% drawn on frame 0
    svg = []
    svg.append(f'<svg id="in-svg" class="fm-svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
    svg.append('<defs><filter id="in-whip" x="-10%" y="-10%" width="120%" height="120%">'
               '<feGaussianBlur id="in-whipblur" stdDeviation="0 0"/></filter></defs>')
    svg.append(rect("in-bg", 0, 0, W, H, C["plaster"]))
    svg.append(rect("in-sky", 0, 0, W, LY, C["sky"]))
    svg.append(rect("in-rosa", 0, LY, W, H - LY, C["rosa"]))
    svg.append('<g id="in-pen">')
    svg.append(f'<path id="in-line" d="M{X0} {LY} H{X1}" stroke="{C["ink"]}" stroke-width="4" fill="none" '
               f'pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="{f(100 * (1 - P0))}"/>')
    svg.append(circle("in-dot", X0 + (X1 - X0) * P0, LY, 15, C["accent"]))
    svg.append("</g>")

    # mid layer: Barragan walls in elevation (world coordinates), each with a shade side and a cast shadow
    walls = []
    def wall(id_, x0, x1, top, col, dark, hole=None, shade=54):
        s = []
        # cast shadow on the far rosa wall (sun to the right -> shadow to the left)
        s.append(rect(None, x0 - 130, max(top + 40, LY), 130, H - max(top + 40, LY), C["rosa_dark"]))
        if hole:
            hx0, hy0, hx1, hy1 = hole
            d = (f"M{x0} {top} H{x1} V{H} H{x0} Z M{hx0} {hy0} V{hy1} H{hx1} V{hy0} Z")
            s.append(f'<path d="{d}" fill="{col}" fill-rule="evenodd"/>')
            # reveal: the wall thickness inside the opening, lit on the right
            s.append(rect(None, hx1 - 22, hy0, 22, hy1 - hy0, dark))
        else:
            s.append(rect(None, x0, top, x1 - x0, H - top, col))
        s.append(rect(None, x0, top, shade, H - top, dark))
        walls.append(f'<g id="{id_}">' + "".join(s) + "</g>")
    wall("in-wA", 820, 1380, 360, C["ochre"], C["ochre_dark"], hole=(1110, 440, 1150, 1000))
    wall("in-wB", 1560, 2060, 560, C["terra"], C["terra_dark"])
    wall("in-wC", 2300, 3100, 250, C["plaster_lit"], C["plaster_shade"], hole=(2600, 480, 2840, 720))
    wall("in-wD", 3300, 3850, 330, C["rosa"], C["rosa_dark"])
    wall("in-wE", 4050, 4850, 450, C["ochre"], C["ochre_dark"])
    svg.append('<g id="in-blurwrap" filter="url(#in-whip)">')
    svg.append('<g id="in-world">' + "".join(walls) + "</g>")
    near = [rect(None, 1250, 960, 640, 120, C["plaster_lit"]), rect(None, 1250, 960, 40, 120, C["plaster_shade"]),
            rect(None, 3600, 900, 700, 180, C["plaster_lit"]), rect(None, 3600, 900, 44, 180, C["plaster_shade"]),
            rect(None, 5600, 940, 900, 140, C["plaster_lit"]), rect(None, 5600, 940, 44, 140, C["plaster_shade"])]
    svg.append('<g id="in-near">' + "".join(near) + "</g>")
    svg.append("</g>")
    svg.append("</svg>")

    body = "\n".join(svg) + "\n" + title_block("in", ["线"], 200, 432, 230, C["ink"], label="Line", label_pos=(470, 600))

    js = f"""
    // the dot draws the line (one ease for both so the tip stays on the dot)
    tl.fromTo('#in-line', {{ strokeDashoffset: {f(100 * (1 - P0))} }}, {{ strokeDashoffset: 0, duration: 1.9, ease: 'power2.inOut' }}, 0);
    tl.fromTo('#in-dot', {{ attr: {{ cx: {f(X0 + (X1 - X0) * P0)}, cy: {LY}, r: 15 }} }}, {{ attr: {{ cx: {X1} }}, duration: 1.9, ease: 'power2.inOut' }}, 0);
    tl.fromTo('#in-pen', {{ scale: 4.2, svgOrigin: '{f(X0 + (X1 - X0) * P0)} {LY}' }}, {{ scale: 1, duration: 1.8, ease: 'power3.out' }}, 0);
    // title lands on the downbeat of bar 2
    glyphIn(tl, '#in-g0', 2.0);
    glyphIn(tl, '#in-label', 2.12);
    // the dot rises: it is the sun
    tl.to('#in-dot', {{ attr: {{ cx: 1500, cy: 300, r: 60 }}, duration: 1.0, ease: 'power2.inOut' }}, 2.4);
    // the line becomes the top of a wall, then the sky arrives
    tl.fromTo('#in-rosa', {{ scaleY: 0, transformOrigin: '50% 0%' }}, {{ scaleY: 1, duration: 0.45, ease: 'expo.out' }}, 2.98);
    tl.fromTo('#in-sky', {{ scaleY: 0, transformOrigin: '50% 100%' }}, {{ scaleY: 1, duration: 0.5, ease: 'expo.out' }}, 3.48);
    tl.to('#in-line', {{ opacity: 0, duration: 0.3, ease: 'power1.out' }}, 3.6);
    blurOut(tl, ['#in-g0', '#in-label'], 3.7);
    // bar 3: the first walls rise out of the line on the beat, one per note
    tl.fromTo('#in-wA', {{ scaleY: 0, transformOrigin: '50% 100%' }}, {{ scaleY: 1, duration: 0.55, ease: 'expo.out' }}, 3.98);
    tl.fromTo('#in-wB', {{ scaleY: 0, transformOrigin: '50% 100%' }}, {{ scaleY: 1, duration: 0.55, ease: 'expo.out' }}, 4.98);
    tl.fromTo('#in-near', {{ scaleY: 0, transformOrigin: '50% 100%' }}, {{ scaleY: 1, duration: 0.45, ease: 'expo.out' }}, 5.48);
    // camera trucks along the walls and whips into the next chapter
    tl.fromTo('#in-world', {{ x: 0 }}, {{ x: -2600, duration: 4.0, ease: 'power2.in' }}, 4.0);
    tl.fromTo('#in-near', {{ x: 0 }}, {{ x: -4160, duration: 4.0, ease: 'power2.in' }}, 4.0);
    tl.to('#in-dot', {{ attr: {{ cx: 1110 }}, duration: 4.0, ease: 'power2.in' }}, 4.0);
    tl.fromTo('#in-whipblur', {{ attr: {{ stdDeviation: '0 0' }} }}, {{ attr: {{ stdDeviation: '26 0' }}, duration: 0.45, ease: 'power3.in' }}, 7.55);
"""
    write("intro.html", scene("intro", "", body, js, C["plaster"]))


# ------------------------------------------------------------------ 02 rhythm  (8-16 s)
def rhythm():
    SKY_H, BEAM_B, FLOOR = 300, 380, 1000
    SP, CW = 240, 70
    SPEED = 480  # px/s -> one column per beat
    svg = [f'<svg id="rh-svg" class="fm-svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
           '<defs><filter id="rh-whip" x="-10%" y="-10%" width="120%" height="120%">'
           '<feGaussianBlur id="rh-whipblur" stdDeviation="22 0"/></filter></defs>']
    # ---- phase A: colonnade elevation
    a = ['<g id="rh-a">']
    a.append(rect(None, 0, 0, W, SKY_H, C["sky"]))
    a.append(circle("rh-sun", 1110, 300, 60, C["accent"]))
    a.append(rect(None, 0, BEAM_B, W, FLOOR - BEAM_B, C["terra"]))
    a.append(rect(None, 0, BEAM_B, W, 44, C["terra_dark"]))          # beam shadow on the wall
    a.append('<g id="rh-slide" filter="url(#rh-whip)"><g id="rh-cols">')
    cols = []
    for i in range(18):
        x = 960 - CW / 2 + SP * (i - 4)
        cols.append(rect(None, x - 52, BEAM_B + 44, CW, FLOOR - BEAM_B - 44, C["terra_dark"]))   # cast shadow
    for i in range(18):
        x = 960 - CW / 2 + SP * (i - 4)
        cols.append(rect(None, x, BEAM_B, CW, FLOOR - BEAM_B, C["plaster_lit"]))
        cols.append(rect(None, x, BEAM_B, 20, FLOOR - BEAM_B, C["plaster_shade"]))
        cols.append(rect(None, x - 8, FLOOR - 26, CW + 16, 26, C["plaster"]))                     # base
        cols.append(rect(None, x - 8, BEAM_B, CW + 16, 18, C["plaster"]))                          # capital
    for i in range(10):
        cols.append(rect(None, 960 + SP * 2 * (i - 2) - 1, SKY_H, 3, BEAM_B - SKY_H, C["plaster_shade"]))  # beam joints
    a.append("".join(cols))
    a.append("</g></g>")
    a.append(rect(None, 0, FLOOR, W, H - FLOOR, C["plaster"]))
    a.append(rect(None, 0, FLOOR, W, 10, C["plaster_shade"]))
    a.append("</g>")
    # the beam itself sits above the moving joints
    a_beam = f'<g id="rh-beam">{rect(None, 0, SKY_H, W, BEAM_B - SKY_H, C["plaster_lit"])}{rect(None, 0, BEAM_B - 12, W, 12, C["plaster_shade"])}</g>'
    svg += a
    # ---- phase B: the same columns in plan
    b = ['<g id="rh-b" style="opacity:0">']
    b.append(rect(None, 0, 0, W, H, C["plaster"]))
    grid = []
    for gx in range(-2, 40):
        grid.append(rect(None, gx * 120, 0, 2, H, C["plaster_shade"]))
    for gy in range(0, 10):
        grid.append(rect(None, -400, gy * 120, 6000, 2, C["plaster_shade"]))
    b.append('<g id="rh-plan">' + "".join(grid))
    b.append(rect(None, -400, 520, 6000, 120, C["pool"]))
    b.append(rect(None, -400, 520, 6000, 10, C["pool_dark"]))
    rows = [400, 760]
    # columns at the positions the elevation columns hold at t = 4.0 (after 1920 px of travel)
    xs = [960 + SP * (i - 4) - SPEED * 4.0 for i in range(18)]
    shadows, tops, sh_tw = [], [], []
    for r_, cy in enumerate(rows):
        for i, cx in enumerate(xs):
            sid = f"rh-sh{r_}-{i}"
            shadows.append(f'<rect id="{sid}" class="rh-sh" x="{f(cx)}" y="{f(cy - 38)}" width="380" height="76" rx="38" '
                           f'fill="{C["shadow"]}" transform="rotate(212 {f(cx)} {f(cy)})"/>')
            sh_tw.append(f"tl.fromTo('#{sid}', {{ attr: {{ transform: 'rotate(212 {f(cx)} {f(cy)})', width: 380 }} }}, "
                         f"{{ attr: {{ transform: 'rotate(152 {f(cx)} {f(cy)})', width: 560 }}, duration: 4.0, ease: 'power1.inOut' }}, 4.0);")
            tops.append(circle(None, cx, cy, 38, C["plaster_lit"], f'stroke="{C["plaster_dark"]}" stroke-width="3"'))
    b.append(f'<g id="rh-shadows" opacity="0.26">' + "".join(shadows) + "</g>")
    b.append("".join(tops))
    b.append("</g></g>")
    svg += b
    svg.append(a_beam.replace('id="rh-beam"', 'id="rh-beam"'))
    svg.append("</svg>")

    body = "\n".join(svg) + "\n" + title_block("rh", ["节", "奏"], 150, 52, 200, C["ink"], label="Rhythm", label_pos=(570, 190))

    sh_init = []
    js = f"""
    // phase A: the colonnade passes at one column per beat (480 px/s), entering out of the whip
    tl.fromTo('#rh-cols', {{ x: 0 }}, {{ x: -{SPEED * 4}, duration: 4.0, ease: 'none' }}, 0);
    tl.fromTo('#rh-slide', {{ x: 420 }}, {{ x: 0, duration: 0.5, ease: 'expo.out' }}, 0);
    tl.fromTo('#rh-whipblur', {{ attr: {{ stdDeviation: '22 0' }} }}, {{ attr: {{ stdDeviation: '0 0' }}, duration: 0.3, ease: 'power2.out' }}, 0);
    tl.fromTo('#rh-sun', {{ attr: {{ cx: 1110 }} }}, {{ attr: {{ cx: 822 }}, duration: 4.0, ease: 'none' }}, 0);
    glyphIn(tl, ['#rh-g0', '#rh-g1'], 0.5);
    glyphIn(tl, '#rh-label', 0.7);
    // phase B (12.0): match cut, elevation -> plan; the columns become circles
    tl.set('#rh-a', {{ opacity: 0 }}, 4.0);
    tl.set('#rh-beam', {{ opacity: 0 }}, 4.0);
    tl.set('#rh-b', {{ opacity: 1 }}, 4.0);
    tl.fromTo('#rh-plan', {{ x: 0 }}, {{ x: -240, duration: 1.0, ease: 'power2.out' }}, 4.0);
    // the sun moves: every shadow turns and lengthens; at 16.0 they lie at the stair's slope (152 deg)
    {{SHADOW_TWEENS}}
    blurOut(tl, ['#rh-g0', '#rh-g1', '#rh-label'], 6.7);
"""
    js = js.replace("{SHADOW_TWEENS}", "\n    ".join(sh_tw))
    write("rhythm.html", scene("rhythm", "", body, js, C["plaster"]))


# ------------------------------------------------------------------ 03 scale  (16-24 s)
def scale():
    RUN, RISE, TW, TH = 120, 64, 156, 34
    svg = [f'<svg id="sc-svg" class="fm-svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">']
    # ---- phase A: cantilevered stair on an ochre wall
    a = ['<g id="sc-a">', rect(None, -2000, -2000, 6000, 6000, C["ochre"]), '<g id="sc-cam">']
    shadows, treads = [], []
    for i in range(16):
        x = 40 + RUN * i
        y = 1040 - RISE * (i + 1)
        yb = y + TH
        shadows.append(poly(f"sc-sh{i}", [(x, yb), (x + TW, yb), (x + TW - 112, yb + 60), (x - 112, yb + 60)], C["ochre_dark"],
                            'style="opacity:0"'))
        treads.append(f'<g id="sc-t{i}" style="opacity:0">' + rect(None, x, y, TW, TH, C["plaster_lit"]) +
                      rect(None, x, y, TW, 7, C["plaster"]) + "</g>")
    a.append("".join(shadows) + "".join(treads))
    a.append("</g></g>")
    svg += a
    # ---- phase B: spiral stair in plan
    CX, CY, RI, RO = 960, 540, 70, 430
    b = ['<g id="sc-b" style="opacity:0">', rect(None, 0, 0, W, H, C["rosa"]),
         circle(None, CX, CY, RO + 46, C["plaster_shade"]), circle(None, CX, CY, RO + 4, C["rosa_dark"]),
         '<g id="sc-spin">']
    for i in range(16):
        a0 = math.radians(-90 + i * 22.5 + 0.8)
        a1 = math.radians(-90 + (i + 1) * 22.5 - 0.8)
        pts = [(CX + RI * math.cos(a0), CY + RI * math.sin(a0)), (CX + RO * math.cos(a0), CY + RO * math.sin(a0)),
               (CX + RO * math.cos(a1), CY + RO * math.sin(a1)), (CX + RI * math.cos(a1), CY + RI * math.sin(a1))]
        a2 = math.radians(-90 + i * 22.5 + 0.8 + 5.5)
        sh = [(CX + RI * math.cos(a0), CY + RI * math.sin(a0)), (CX + RO * math.cos(a0), CY + RO * math.sin(a0)),
              (CX + RO * math.cos(a2), CY + RO * math.sin(a2)), (CX + RI * math.cos(a2), CY + RI * math.sin(a2))]
        b.append(f'<g id="sc-w{i}" style="opacity:0">' + poly(None, pts, C["plaster_lit"]) + poly(None, sh, C["plaster_dark"]) + "</g>")
    b.append(circle("sc-eye", CX, CY, RI - 6, C["accent"]))
    b.append("</g></g>")
    svg += b
    svg.append("</svg>")

    body = "\n".join(svg) + "\n" + title_block("sc", ["阶"], 150, 70, 230, C["ink"], label="Scale", label_pos=(420, 222),
                                               sub=("音阶 · 台阶", 420, 104, 44))
    js_hits = []
    for e in EVENTS["scale"]:
        t = e["t"] - 16.0
        i = e["i"]
        js_hits.append(f"tl.set('#sc-t{i}', {{ opacity: 1 }}, {t:.3f});")
        js_hits.append(f"tl.fromTo('#sc-sh{i}', {{ opacity: 1, scaleY: 0, transformOrigin: '50% 0%' }}, "
                       f"{{ opacity: 1, scaleY: 1, duration: 0.3, ease: 'expo.out' }}, {t:.3f});")
    for e in EVENTS["spiral"]:
        t = e["t"] - 16.0
        i = e["i"]
        js_hits.append(f"tl.set('#sc-w{i}', {{ opacity: 1 }}, {t:.3f});")
    # camera: start close on the first treads, follow the climb, then pull back to the whole flight
    def cam(s, fx, fy, sx, sy):
        return f"x: {f(sx - s * fx)}, y: {f(sy - s * fy)}, scale: {s}"
    js = f"""
    tl.fromTo('#sc-cam', {{ svgOrigin: '0 0', {cam(3.2, 110, 1000, 860, 640)} }},
              {{ {cam(2.0, 980, 560, 1060, 560)}, duration: 2.0, ease: 'power1.inOut' }}, 0);
    tl.to('#sc-cam', {{ {cam(1.0, 960, 540, 960, 560)}, duration: 1.7, ease: 'power2.inOut' }}, 2.0);
    {chr(10).join('    ' + h for h in js_hits)}
    glyphIn(tl, '#sc-g0', 0.45);
    glyphIn(tl, '#sc-sub', 0.6);
    glyphIn(tl, '#sc-label', 0.7);
    blurOut(tl, ['#sc-g0', '#sc-sub', '#sc-label'], 3.55);
    // phase B (20.0): spiral in plan; it turns while the arpeggio circles it, then we dive into its eye
    tl.set('#sc-a', {{ opacity: 0 }}, 4.0);
    tl.set('#sc-b', {{ opacity: 1 }}, 4.0);
    tl.fromTo('#sc-spin', {{ rotation: 0, svgOrigin: '960 540' }}, {{ rotation: 60, duration: 4.0, ease: 'none' }}, 4.0);
    tl.fromTo('#sc-b', {{ scale: 1, svgOrigin: '960 540' }}, {{ scale: {300 / 64:.4f}, duration: 1.0, ease: 'power3.in' }}, 7.0);
"""
    write("scale.html", scene("scale", "", body, js, C["ochre"]))


if __name__ == "__main__":
    intro()
    rhythm()
    scale()
