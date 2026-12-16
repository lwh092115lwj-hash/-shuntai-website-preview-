"""Scenes 4-7: montage (shapes), light, harmony (score -> city), nocturne (windows = notes)."""
import math
import random
from common import C, W, H, f, rect, poly, circle, title_block, scene, write, EVENTS, staff_index

CX, CY = 960, 540
DARK = {C["rosa"]: C["rosa_dark"], C["ochre"]: C["ochre_dark"], C["terra"]: C["terra_dark"],
        C["plaster_lit"]: C["plaster_dark"], C["plaster"]: C["plaster_dark"], C["sky"]: C["sky_dark"],
        C["pool"]: C["pool_dark"], C["plaster_shade"]: C["plaster_dark"]}


# ------------------------------------------------------------------ 04 montage  (24-32 s)
def shape_path(kind, s, dx=0, dy=0):
    """Opening shapes around the frame centre, scaled by s."""
    cx, cy = CX + dx, CY + dy
    if kind == "circle":
        r = 300 * s
        return f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" FILL/>'
    if kind == "square":
        h = 270 * s
        return f'<rect x="{f(cx - h)}" y="{f(cy - h)}" width="{f(2 * h)}" height="{f(2 * h)}" FILL/>'
    if kind == "arch":
        hw = 240 * s
        top = cy - 60 * s
        bot = cy + 320 * s
        return (f'<path d="M{f(cx - hw)} {f(bot)} V{f(top)} A{f(hw)} {f(hw)} 0 0 1 {f(cx + hw)} {f(top)} V{f(bot)} Z" FILL/>')
    raise ValueError(kind)


def opening(uid, kind, s, wall, beyond):
    """A wall with an opening; the reveal (wall thickness) shows as a darker sliver, upper-left."""
    clip = shape_path(kind, s).replace("FILL", "")
    out = [f'<clipPath id="{uid}-clip">{clip}</clipPath>', rect(None, -400, -400, W + 800, H + 800, wall),
           f'<g clip-path="url(#{uid}-clip)">', rect(None, -400, -400, W + 800, H + 800, DARK.get(wall, C["shadow"])),
           shape_path(kind, s, 34 * s, 34 * s).replace("FILL", f'fill="{beyond}"'), "</g>"]
    return "".join(out)


def montage():
    shots = []  # (start, dur, inner svg)
    # eight shots on the beat: one circle holds its place while its world changes
    joints = "".join(rect(None, x, 0, 3, H, C["plaster_shade"]) for x in range(0, W, 160)) + \
        "".join(rect(None, 0, y, W, 3, C["plaster_shade"]) for y in range(60, H, 160))
    tiles = "".join(rect(None, x, 0, 4, H, C["terra_dark"]) for x in range(0, W, 120)) + \
        "".join(rect(None, 0, y, W, 4, C["terra_dark"]) for y in range(0, H, 120))
    beat = [
        rect(None, -400, -400, W + 800, H + 800, C["sky"]) + circle(None, CX, CY, 300, C["accent"]) +
        rect(None, -400, 880, W + 800, 600, C["rosa"]) + rect(None, -400, 880, W + 800, 16, C["rosa_dark"]),
        opening("mt-b1", "circle", 1, C["rosa"], C["sky"]),
        opening("mt-b2", "circle", 1, C["ochre"], C["terra"]),
        rect(None, -400, -400, W + 800, H + 800, C["plaster"]) + joints +
        f'<rect x="{CX}" y="{CY - 300}" width="1500" height="600" rx="300" fill="{C["shadow"]}" opacity="0.24" transform="rotate(158 {CX} {CY})"/>' +
        circle(None, CX, CY, 300, C["plaster_lit"], f'stroke="{C["plaster_dark"]}" stroke-width="10"'),
        opening("mt-b4", "circle", 1, C["plaster_shade"], C["sky"]),
        rect(None, -400, -400, W + 800, H + 800, C["terra"]) + tiles + circle(None, CX, CY, 322, C["plaster_lit"]) +
        f'<clipPath id="mt-b5-clip"><circle cx="{CX}" cy="{CY}" r="300"/></clipPath><g clip-path="url(#mt-b5-clip)">' +
        rect(None, 0, 0, W, H, C["pool_dark"]) + circle(None, CX + 40, CY + 40, 300, C["pool"]) + "</g>",
        rect(None, -400, -400, W + 800, H + 800, C["night"]) + circle(None, CX, CY, 300, C["moon"]) +
        rect(None, -400, 930, W + 800, 600, C["facade"]) +
        "".join(rect(None, 140 + 120 * i, 970, 40, 56, C["window"] if (i * 7) % 5 == 0 else C["win_off"]) for i in range(15)),
        rect(None, -400, -400, W + 800, H + 800, C["ochre"]) + circle(None, CX, CY, 300, C["plaster_lit"]) +
        circle(None, CX, CY, 236, C["ochre_dark"]) + circle(None, CX, CY, 172, C["plaster_lit"]) +
        circle(None, CX, CY, 108, C["ochre_dark"]) + circle(None, CX, CY, 44, C["accent"]),
    ]
    for k, inner in enumerate(beat):
        shots.append((0.5 * k, 0.5, inner, 1.0, 1.045))
    # sixteen on the half beat: walls with openings, each opening showing the next wall, pushing in
    walls = [C["rosa"], C["ochre"], C["terra"], C["plaster_lit"], C["sky"], C["pool"]]
    kinds = ["circle", "square", "arch"]
    for k in range(16):
        s0 = 1.07 ** k
        wall = walls[k % len(walls)]
        beyond = walls[(k + 1) % len(walls)] if k < 15 else C["room"]
        shots.append((4.0 + 0.25 * k, 0.25, opening(f"mt-h{k}", kinds[k % 3], 1, wall, beyond), s0, s0 * 1.07))

    body, js = [], []
    for i, (st, du, inner, s0, s1) in enumerate(shots):
        body.append(f'<div id="mt-s{i}" class="clip" data-start="{st}" data-duration="{du}" data-track-index="0" '
                    f'style="position:absolute;inset:0">'
                    f'<svg class="fm-svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><g id="mt-z{i}">{inner}</g></svg></div>')
        js.append(f"tl.fromTo('#mt-z{i}', {{ scale: {s0:.4f}, svgOrigin: '{CX} {CY}' }}, "
                  f"{{ scale: {s1:.4f}, duration: {du}, ease: 'none' }}, {st});")
    write("montage.html", scene("montage", "", "\n".join(body), "    " + "\n    ".join(js), C["sky"]))


# ------------------------------------------------------------------ 05 light  (32-36 s)
def light():
    svg = [f'<svg id="lt-svg" class="fm-svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
           rect(None, 0, 0, W, H, C["room"]), rect(None, 0, 840, W, 240, C["room_floor"]),
           rect(None, 0, 836, W, 6, "#342B27"),
           rect(None, 860, 0, 200, 70, C["sky"]), rect(None, 0, 0, 860, 70, "#17120F"), rect(None, 1060, 0, 860, 70, "#17120F"),
           '<g id="lt-lightg">',
           poly("lt-beam", [(860, 70), (1060, 70), (1360, 905), (1080, 905)], C["plaster_lit"], 'opacity="0.10"'),
           f'<ellipse id="lt-pool" cx="1220" cy="905" rx="250" ry="58" fill="{C["plaster_lit"]}"/>',
           "</g>", "</svg>"]
    body = "\n".join(svg) + "\n" + title_block("lt", ["光"], 300, 330, 230, C["plaster"], label="Light", label_pos=(570, 498))
    js = """
    glyphIn(tl, '#lt-g0', 0.5);
    glyphIn(tl, '#lt-label', 0.66);
    tl.fromTo('#lt-lightg', { x: 0 }, { x: -46, duration: 3.0, ease: 'none' }, 0);
    blurOut(tl, ['#lt-g0', '#lt-label'], 2.85);
    // the pool of light becomes the next world
    tl.to('#lt-beam', { opacity: 0, duration: 0.5, ease: 'power1.in' }, 3.0);
    tl.fromTo('#lt-pool', { scale: 1, svgOrigin: '1220 905' }, { scale: 20, duration: 1.0, ease: 'power3.in' }, 3.0);
"""
    write("light.html", scene("light", "", body, js, C["room"]))


# ------------------------------------------------------------------ 06 harmony  (36-52 s)
BCOL = [C["rosa"], C["ochre"], C["plaster_lit"], C["terra"], C["pool"]]


def harmony():
    T0 = 36.0
    PX = 400.0                         # px per second of music: x = time, width = duration, height = pitch
    STAFF_BOT, GAP = 580, 40           # bottom line E4; lines 40 px apart, 20 px per diatonic step
    GROUND = 880
    mel = [m for m in EVENTS["melody"] if m["section"] == "chorus"]
    for i, m in enumerate(mel):
        m["next"] = mel[i + 1]["t"] if i + 1 < len(mel) else m["t"] + m["dur"]

    def wx(t):
        return 260 + (t - T0) * PX

    world, far, lit, notes, hits = [], [], [], [], []
    # staff
    staff = "".join(f'<path class="hm-staff" d="M60 {STAFF_BOT - GAP * k} H2300" stroke="{C["ink"]}" stroke-width="3" '
                    f'pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100"/>' for k in range(5))
    rnd = random.Random(11)
    for i, m in enumerate(mel):
        idx = staff_index(m["note"])
        x = wx(m["t"])
        bw = m["dur"] * PX - 14
        bh = 140 + 52 * (idx - 2)
        col = BCOL[i % len(BCOL)]
        dark = DARK[col]
        bx = x + 7
        # building: shade side, front, roof cap, windows
        b = [rect(None, bx, GROUND - bh, bw, bh, col), rect(None, bx, GROUND - bh, 22, bh, dark),
             rect(None, bx - 4, GROUND - bh - 10, bw + 8, 10, C["plaster_lit"] if col != C["plaster_lit"] else C["plaster_shade"])]
        wins = []
        if bw >= 70:
            ncol = max(1, int((bw - 46) // 34))
            nrow = max(1, int((bh - 70) // 50))
            x0 = bx + 22 + (bw - 22 - (ncol * 34 - 18)) / 2
            for r_ in range(nrow):
                for c_ in range(ncol):
                    wx_, wy_ = x0 + c_ * 34, GROUND - bh + 34 + r_ * 50
                    b.append(rect(None, wx_, wy_, 16, 26, dark))
                    if rnd.random() < 0.42 and i != len(mel) - 1:
                        wins.append(rect(None, wx_, wy_, 16, 26, C["window"]))
        world.append(f'<g id="hm-b{i}" style="opacity:0">' + "".join(b) + "</g>")
        lit.append(f'<g id="hm-l{i}" style="opacity:0">' + "".join(wins) + "</g>")
        # note on the staff (only the notes heard before the drop)
        if m["t"] < 40.0:
            y = STAFF_BOT - 20 * idx
            up = idx < 6
            stem = (f'<path d="M{f(x + 21)} {f(y - 4)} V{f(y - 118)}" stroke="{C["ink"]}" stroke-width="4"/>' if up else
                    f'<path d="M{f(x - 21)} {f(y + 4)} V{f(y + 118)}" stroke="{C["ink"]}" stroke-width="4"/>')
            ledger = (f'<path d="M{f(x - 40)} {STAFF_BOT - 200} H{f(x + 40)}" stroke="{C["ink"]}" stroke-width="3"/>'
                      if idx >= 10 else "")
            notes.append(f'<g id="hm-n{i}" style="opacity:0">{ledger}<g id="hm-ns{i}">{stem}</g>'
                         f'<ellipse id="hm-nh{i}" cx="{f(x)}" cy="{f(y)}" rx="24" ry="17" fill="{C["accent"]}" '
                         f'transform="rotate(-22 {f(x)} {f(y)})"/></g>')
            t = m["t"] - T0
            hits.append(f"tl.set('#hm-n{i}', {{ opacity: 1 }}, {t:.3f});")
            hits.append(f"tl.fromTo('#hm-nh{i}', {{ scale: 1.35, svgOrigin: '{f(x)} {f(y)}' }}, {{ scale: 1, duration: 0.22, ease: 'expo.out' }}, {t:.3f});")
            if m["next"] < 40.0:
                hits.append(f"tl.set('#hm-nh{i}', {{ fill: '{C['ink']}' }}, {m['next'] - T0:.3f});")
            else:
                hits.append(f"tl.set('#hm-nh{i}', {{ fill: '{C['ink']}' }}, 3.7);")
            # the drop: notes fall to the ground line, then the buildings rise in their place
            hits.append(f"tl.to('#hm-nh{i}', {{ attr: {{ cy: {GROUND - 17} }}, duration: 0.24, ease: 'power3.in' }}, {3.74 + 0.012 * i:.3f});")
            hits.append(f"tl.to('#hm-ns{i}', {{ opacity: 0, duration: 0.12 }}, 3.72);")
            hits.append(f"tl.set('#hm-n{i}', {{ opacity: 0 }}, {4.0 + 0.012 * i:.3f});")
            rise_t = 4.0 + 0.012 * i
            hits.append(f"tl.set('#hm-b{i}', {{ opacity: 1 }}, {rise_t:.3f});")
            hits.append(f"tl.fromTo('#hm-b{i}', {{ scaleY: 0, transformOrigin: '50% 100%' }}, {{ scaleY: 1, duration: 0.7, ease: 'expo.out' }}, {rise_t:.3f});")
        else:
            t = m["t"] - T0
            hits.append(f"tl.set('#hm-b{i}', {{ opacity: 1 }}, {t:.3f});")
            hits.append(f"tl.fromTo('#hm-b{i}', {{ scaleY: 0, transformOrigin: '50% 100%' }}, {{ scaleY: 1, duration: 0.55, ease: 'expo.out' }}, {t:.3f});")
        hits.append(f"tl.set('#hm-l{i}', {{ opacity: 1 }}, {15.2 + rnd.random() * 0.25:.3f});")
    # far skyline (parallax 0.5), pale
    x = -200
    k = 0
    while x < 4200:
        w_ = rnd.choice([110, 150, 190, 240])
        h_ = rnd.choice([220, 300, 360, 420, 500])
        far.append(f'<g id="hm-f{k}">' + rect(None, x, GROUND - h_, w_, h_, "#C9DAE4") +
                   rect(None, x, GROUND - h_, 16, h_, "#B5CAD6") + "</g>")
        hits.append(f"tl.fromTo('#hm-f{k}', {{ scaleY: 0, transformOrigin: '50% 100%' }}, {{ scaleY: 1, duration: 1.2, ease: 'expo.out' }}, {4.2 + 0.06 * k:.3f});")
        x += w_ + rnd.choice([10, 30, 60])
        k += 1

    last = len(mel) - 1
    lx = wx(mel[last]["t"]) + 7 + (mel[last]["dur"] * PX - 14) / 2
    # screen position of the last building's middle after truck (-4300) and pull back (0.5 about 1460,880)
    sx = 1460 + (lx - 4300 - 1460) * 0.5
    bh_last = 140 + 52 * (staff_index(mel[last]["note"]) - 2)
    sy = GROUND - (bh_last * 0.5) * 0.55

    svg = [f'<svg id="hm-svg" class="fm-svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
           rect(None, 0, 0, W, H, C["plaster"]),
           f'<rect id="hm-sky" x="0" y="0" width="{W}" height="{GROUND}" style="fill:{C["sky"]}"/>',
           circle("hm-sun", 1500, 250, 60, C["accent"], 'style="opacity:0"'),
           '<g id="hm-zoom"><g id="hm-pull">',
           '<g id="hm-far">' + "".join(far) + "</g>",
           '<g id="hm-world">', rect(None, -2000, GROUND, 12000, 1400, C["plaster"]), rect(None, -2000, GROUND, 12000, 8, C["plaster_shade"]),
           f'<g id="hm-staffg">{staff}</g>', "".join(world),
           f'<rect id="hm-night" x="-3000" y="-2000" width="16000" height="6000" fill="#1C2236" style="opacity:0"/>',
           "".join(lit), "".join(notes), "</g>",
           "</g></g>", "</svg>"]
    body = "\n".join(svg) + "\n" + title_block("hm", ["和", "声"], 150, 70, 200, C["ink"], label="Harmony", label_pos=(570, 208))
    js = f"""
    glyphIn(tl, ['#hm-g0', '#hm-g1'], 0.4);
    glyphIn(tl, '#hm-label', 0.6);
    tl.fromTo('.hm-staff', {{ strokeDashoffset: 100 }}, {{ strokeDashoffset: 0, duration: 0.32, ease: 'power3.out', stagger: 0.03 }}, 0);
    blurOut(tl, ['#hm-g0', '#hm-g1', '#hm-label'], 3.3);
    {chr(10).join('    ' + h for h in hits)}
    tl.to('.hm-staff', {{ opacity: 0, duration: 0.2, ease: 'power1.in' }}, 3.7);
    // the score scrolls past a fixed playhead (x = 1460) from 39.0
    tl.fromTo('#hm-world', {{ x: 0 }}, {{ x: -100, duration: 0.5, ease: 'power1.in' }}, 3.0);
    tl.to('#hm-world', {{ x: -4300, duration: 10.5, ease: 'none' }}, 3.5);
    tl.fromTo('#hm-far', {{ x: 0 }}, {{ x: -50, duration: 0.5, ease: 'power1.in' }}, 3.0);
    tl.to('#hm-far', {{ x: -2150, duration: 10.5, ease: 'none' }}, 3.5);
    // 40.0: the sky arrives with the city, and the sun
    tl.fromTo('#hm-sky', {{ scaleY: 0, transformOrigin: '50% 0%' }}, {{ scaleY: 1, duration: 0.6, ease: 'expo.out' }}, 4.0);
    tl.set('#hm-sun', {{ opacity: 1 }}, 4.0);
    // 50.0: pull back to the whole street; the sun sets into the horizon; night
    tl.fromTo('#hm-pull', {{ scale: 1, svgOrigin: '1460 {GROUND}' }}, {{ scale: 0.5, duration: 1.4, ease: 'power2.inOut' }}, 14.0);
    tl.to('#hm-sun', {{ attr: {{ cy: {GROUND + 70} }}, duration: 1.4, ease: 'power2.in' }}, 14.0);
    tl.to('#hm-sky', {{ fill: '{C["night"]}', duration: 0.7, ease: 'power2.inOut' }}, 14.7);
    tl.to('#hm-night', {{ opacity: 0.9, duration: 0.7, ease: 'power2.inOut' }}, 14.7);
    // 51.5: into the last building's windows
    tl.fromTo('#hm-zoom', {{ scale: 1, svgOrigin: '{f(sx)} {f(sy)}' }}, {{ scale: 7, duration: 0.5, ease: 'power3.in' }}, 15.5);
"""
    write("harmony.html", scene("harmony", "", body, js, C["plaster"]))


# ------------------------------------------------------------------ 07 nocturne  (52-60 s)
def nocturne():
    FX0, FX1, FY = 300, 1620, 290
    PITCH_X, PITCH_Y, WW, WH = 80, 96, 52, 66
    GX0 = FX0 + ((FX1 - FX0) - (16 * PITCH_X - (PITCH_X - WW))) / 2
    GY0 = 340
    svg = [f'<svg id="nc-svg" class="fm-svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
           rect(None, -2000, -2000, 6000, 6000, C["night"]), '<g id="nc-cam"><g id="nc-follow">',
           circle(None, 1720, 150, 46, C["moon"]),
           rect(None, FX0, FY, FX1 - FX0, 2000, C["facade"]), rect(None, FX0, FY, 30, 2000, C["facade_dark"]),
           rect(None, FX0 - 8, FY - 16, FX1 - FX0 + 16, 16, "#3A4262")]
    for r_ in range(8):
        for c_ in range(16):
            x, y = GX0 + c_ * PITCH_X, GY0 + r_ * PITCH_Y
            svg.append(rect(None, x, y, WW, WH, C["win_off"]))
            svg.append(f'<g id="nc-w{r_}-{c_}" class="nc-win" style="opacity:0">' + rect(None, x, y, WW, WH, C["window"]) +
                       rect(None, x, y, WW, 10, C["window_dark"]) + "</g>")
    svg.append(rect(None, -2000, 1076, 6000, 1000, "#151A2B"))
    svg.append("</g></g></svg>")
    body = "\n".join(svg) + "\n" + title_block("nc", ["夜", "曲"], 120, 44, 200, C["plaster"], label="Nocturne", label_pos=(540, 182))
    hits = []
    for e in EVENTS["nocturne"]:
        t = e["t"] - 52.0
        hits.append(f"tl.set('#nc-w{e['row']}-{e['col']}', {{ opacity: 1 }}, {t:.3f});")
    # follow cam: scale 1.35, column c at screen centre, c moving at 4 columns per second from 56.0
    S = 1.35
    cy_world = GY0 + (8 * PITCH_Y) / 2
    def camx(c):
        return 960 - S * (GX0 + c * PITCH_X + WW / 2)
    js = f"""
    // arrive slightly large out of the zoom, then settle
    tl.fromTo('#nc-cam', {{ scale: 1.22, svgOrigin: '960 600', x: 0, y: 0 }}, {{ scale: 1, duration: 0.7, ease: 'expo.out' }}, 0);
    glyphIn(tl, ['#nc-g0', '#nc-g1'], 0.5);
    glyphIn(tl, '#nc-label', 0.7);
    blurOut(tl, ['#nc-g0', '#nc-g1', '#nc-label'], 3.6);
    {chr(10).join('    ' + h for h in hits)}
    // 56.0: punch in and ride the playhead along the facade
    tl.fromTo('#nc-follow', {{ svgOrigin: '0 0', scale: 1, x: 0, y: 0 }}, {{ scale: {S}, x: {f(camx(3.5))}, y: {f(540 - S * cy_world)}, duration: 0.001 }}, 3.999);
    tl.to('#nc-follow', {{ x: {f(camx(13))}, duration: 3.5, ease: 'none' }}, 4.0);
    // 59.5: every window on, cut back to the whole building
    tl.set('#nc-follow', {{ scale: 1, x: 0, y: 0 }}, 7.5);
    tl.set('.nc-win', {{ opacity: 1 }}, 7.5);
"""
    write("nocturne.html", scene("nocturne", "", body, js, C["night"]))


if __name__ == "__main__":
    montage()
    light()
    harmony()
    nocturne()
