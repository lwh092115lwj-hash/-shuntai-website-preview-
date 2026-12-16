"""Scenes 8-9: finale (split-screen recap of frozen moments), outro (the line, the dot, the quote)."""
from common import C, W, H, f, rect, circle, scene, write

M, G = 48, 16


def grid(cols, rows):
    w = (W - 2 * M - (cols - 1) * G) / cols
    h = (H - 2 * M - (rows - 1) * G) / rows
    return [(M + c * (w + G), M + r * (h + G), w, h) for r in range(rows) for c in range(cols)]


def finale():
    L2 = ["colonnade", "facadelit"]
    L4 = ["steps", "sun", "light", "skyline"]
    L9 = ["walls", "plan", "spiral", "pool", "staff", "nightcity", "moon", "column", "facade"]
    EXTRA = ["colonnade", "facadelit", "steps", "sun", "light", "skyline", "stairs", "street", "moon"]
    layouts = [("l2", 0.0, 2.0, grid(2, 1), [[n] for n in L2]),
               ("l4", 2.0, 2.0, grid(2, 2), [[n] for n in L4]),
               ("l9", 4.0, 4.0, grid(3, 3), [[n, EXTRA[(p * 4) % 9], EXTRA[(p * 4 + 5) % 9]] for p, n in enumerate(L9)])]
    css = """
    .fn-pane { position: absolute; overflow: hidden; background: #D6CCBB; }
    .fn-img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
"""
    body, js = [], []
    for lid, st, du, boxes, imgs in layouts:
        panes = []
        for p, ((x, y, w, h), names) in enumerate(zip(boxes, imgs)):
            tags = "".join(f'<img id="fn-{lid}-{p}-{k}" class="fn-img" src="assets/stills/{n}.jpg" alt="" '
                           f'style="opacity:{1 if k == 0 else 0}"/>' for k, n in enumerate(names))
            panes.append(f'<div id="fn-{lid}-{p}" class="fn-pane" style="left:{f(x)}px;top:{f(y)}px;width:{f(w)}px;height:{f(h)}px">'
                         f'{tags}</div>')
            # reveal on the bar: a fast wipe, panes staggered left to right
            side = "0% 46% 0% 0%" if p % 2 == 0 else "0% 0% 0% 46%"
            js.append(f"tl.fromTo('#fn-{lid}-{p}', {{ clipPath: 'inset({side})' }}, "
                      f"{{ clipPath: 'inset(0% 0% 0% 0%)', duration: 0.3, ease: 'expo.out' }}, {st:.3f});")
            # slow drift inside each frozen frame
            dx = 18 if p % 2 else -18
            for k in range(len(names)):
                js.append(f"tl.fromTo('#fn-{lid}-{p}-{k}', {{ scale: 1.04, x: 0 }}, {{ scale: 1.1, x: {dx}, duration: {du}, ease: 'none' }}, {st});")
            if lid == "l9":
                # 66.0-67.4: the grid re-cuts on every half beat
                for step in range(6):
                    t = 6.0 + 0.25 * step
                    k = (step + p + 1) % 3
                    for j in range(3):
                        js.append(f"tl.set('#fn-{lid}-{p}-{j}', {{ opacity: {1 if j == k else 0} }}, {t:.3f});")
                # 67.4: every frame folds into one line across the middle
                cy = y + h / 2
                js.append(f"tl.to('#fn-{lid}-{p}', {{ y: {f(540 - cy)}, scaleY: 0.006, transformOrigin: '50% 50%', "
                          f"duration: 0.45, ease: 'power3.in' }}, 7.42);")
        body.append(f'<div id="fn-{lid}" class="clip" data-start="{st}" data-duration="{du}" data-track-index="0" '
                    f'style="position:absolute;inset:0">' + "".join(panes) + "</div>")
    js_text = "    " + "\n    ".join(js)
    write("finale.html", scene("finale", css, "\n".join(body), js_text, C["plaster"]))


def outro():
    QUOTE = "建筑，是凝固的音乐。"
    LX0, LX1, LY = 360, 1560, 540
    spans = "".join(f'<span id="ot-q{i}" class="ot-q">{g}</span>' for i, g in enumerate(QUOTE))
    css = f"""
    .ot-q {{ display: inline-block; opacity: 0; }}
    #ot-quote {{ position: absolute; left: {LX0}px; top: 404px; font-family: 'FM Serif', serif; font-weight: 500; font-size: 92px;
                letter-spacing: 0.06em; line-height: 1; color: {C["ink"]}; white-space: nowrap; }}
"""
    svg = (f'<svg id="ot-svg" class="fm-svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
           f'<rect id="ot-line" x="40" y="{LY - 2}" width="1840" height="4" fill="{C["ink"]}"/>'
           f'{circle("ot-dot", LX1, LY, 15, C["accent"])}</svg>')
    body = (svg + f'<div id="ot-quote">{spans}</div>'
            f'<div id="ot-en" class="fm-label" style="left:{LX0}px;top:584px;color:{C["ink"]};opacity:0">Architecture is frozen music</div>'
            f'<div id="ot-by" class="fm-label" style="left:{LX0}px;top:632px;color:#6F6458;opacity:0">— J. W. von Goethe, 1829</div>')
    js = f"""
    // the folded frames become one line, which settles to its length; the dot lands on the tonic
    tl.fromTo('#ot-line', {{ attr: {{ x: 40, width: 1840 }} }}, {{ attr: {{ x: {LX0}, width: {LX1 - LX0} }}, duration: 0.7, ease: 'power3.out' }}, 0);
    tl.fromTo('#ot-dot', {{ scale: 1.7, svgOrigin: '{LX1} {LY}' }}, {{ scale: 1, duration: 0.35, ease: 'expo.out' }}, 0);
    tl.fromTo('.ot-q', {{ opacity: 0, color: '{C["plaster_dark"]}' }}, {{ opacity: 1, color: '{C["ink"]}', duration: 0.4, ease: 'power2.out', stagger: 0.09 }}, 0.4);
    glyphIn(tl, '#ot-en', 1.6);
    glyphIn(tl, '#ot-by', 1.78);
    // 73.0: the words leave, the line returns into the dot
    blurOut(tl, ['.ot-q', '#ot-en', '#ot-by'], 4.95, 0.025);
    tl.to('#ot-line', {{ attr: {{ x: {LX1}, width: 0 }}, duration: 0.6, ease: 'power2.inOut' }}, 5.0);
"""
    write("outro.html", scene("outro", css, body, js, C["plaster"]))


if __name__ == "__main__":
    finale()
    outro()
