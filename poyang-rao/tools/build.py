#!/usr/bin/env python3
"""Generate the 《饶》 sample's compositions (static HTML; run once, then edit the HTML directly)."""
import json, re, math, random, pathlib

P = pathlib.Path(__file__).resolve().parent.parent
HZ = json.load(open(str(pathlib.Path(__file__).with_name('rao-hanzi.json'))))
STROKES, MEDIANS = HZ['strokes'], HZ['medians']
LEFT, RIGHT = [0, 1, 2], [3, 4, 5, 6, 7, 8]
INK, ZHU, YUE = '#1d1915', '#b5352a', '#e8e0d0'

FONT = """@font-face { font-family: 'NSC'; src: url('assets/fonts/NotoSerifSC-sub.woff2') format('woff2'); font-weight: 200 900; font-display: block; }"""
ROUGH = """<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <filter id="{p}-rough" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="4" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="1.1" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="d"/></feMerge>
  </filter>
  <filter id="{p}-rs" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="9" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/>
  </filter></defs></svg>"""

def outline_paths(idx, pre, hidden=False):
    op = ' opacity="0"' if hidden else ''
    return ''.join(f'<path id="{pre}-o{i}" d="{STROKES[i]}" fill="currentColor"{op}/>' for i in idx)

def char_svg(sid, idx, left, color, pre, write=False):
    """An 800x800 box; glyph coordinates are Make Me a Hanzi's 1024 units, y flipped."""
    inner = ''
    if write:
        clips = ''.join(f'<clipPath id="{pre}-c{i}"><path d="{STROKES[i]}"/></clipPath>' for i in idx)
        meds = ''
        for i in idx:
            m = MEDIANS[i]
            d = 'M' + ' L'.join(f'{x} {y}' for x, y in m)
            meds += (f'<path id="{pre}-m{i}" d="{d}" clip-path="url(#{pre}-c{i})" pathLength="100" '
                     f'stroke-dasharray="100 130" stroke-dashoffset="115" stroke-width="210" stroke="currentColor" '
                     f'stroke-linecap="round" stroke-linejoin="round" fill="none"/>')
        inner = f'<defs>{clips}</defs>{meds}{outline_paths(idx, pre, hidden=True)}'
    else:
        inner = outline_paths(idx, pre)
    return (f'<svg id="{sid}" class="glyph" viewBox="0 0 1024 1024" style="left:{left}px;color:{color}">'
            f'<g filter="url(#{pre.split("-")[0]}-rough)"><g transform="translate(0,900) scale(1,-1)">{inner}</g></g></svg>')

def med_len(i):
    m = MEDIANS[i]
    return sum(math.dist(m[k], m[k + 1]) for k in range(len(m) - 1))

def chars(text, pre, cls='ch'):
    return ''.join(f'<span class="{cls}" id="{pre}{k}">{c}</span>' for k, c in enumerate(text))

def sub(sid, start, dur, text, color=INK, extra=''):
    return (f'<div id="{sid}" class="clip sub" data-start="{start}" data-duration="{dur}" data-track-index="5" '
            f'style="color:{color};{extra}"><span id="{sid}-t">{text}</span></div>')

def sub_anim(sid, start, dur):
    return (f'tl.fromTo("#{sid}-t", {{opacity: 0, filter: "blur(6px)"}}, {{opacity: 1, filter: "blur(0px)", duration: 0.18, ease: "power2.out"}}, {start});\n'
            f'  tl.to("#{sid}-t", {{opacity: 0, filter: "blur(6px)", duration: 0.16, ease: "power2.in"}}, {round(start + dur - 0.2, 3)});\n')

BASE_CSS = f"""
    {FONT}
    #root {{ position: absolute; inset: 0; overflow: hidden; font-family: 'NSC', serif; }}
    .ground {{ position: absolute; inset: 0; background-size: cover; background-position: center; }}
    .glyph {{ position: absolute; top: 150px; width: 800px; height: 800px; overflow: visible; }}
    .sub {{ position: absolute; left: 0; right: 0; top: 944px; text-align: center; font-weight: 600; font-size: 36px; letter-spacing: 0.08em; line-height: 1.3; }}
    .vert {{ position: absolute; writing-mode: vertical-rl; line-height: 1; }}
"""

def scene(cid, dur, css, body, js):
    return f"""<template>
  <style>{BASE_CSS}{css}
  </style>
  <div id="root" data-composition-id="{cid}" data-width="1920" data-height="1080" data-duration="{dur}">
{body}
  </div>
  <script>
  const tl = gsap.timeline({{ paused: true }});
  {js}
  window.__timelines["{cid}"] = tl;
  </script>
</template>
"""

# ---------------------------------------------------------------- S1 写 (0 – 7.6)
def s1():
    lens = [med_len(i) for i in range(9)]
    total = sum(lens)
    t, js = 0.25, ''
    for i in range(9):
        d = round(0.18 + lens[i] / total * 1.2, 3)
        js += f'tl.fromTo("#s1w-m{i}", {{attr: {{"stroke-dashoffset": 115}}}}, {{attr: {{"stroke-dashoffset": 0}}, duration: {d}, ease: "power1.inOut"}}, {round(t, 3)});\n  '
        js += f'tl.set("#s1w-o{i}", {{opacity: 1}}, {round(t + d, 3)});\n  '
        t += d + 0.06
    body = f"""    <div id="s1-paper" class="ground" style="background-image:url(assets/img/paper.png)"></div>
    {ROUGH.format(p='s1w')}
    {char_svg('s1-right', RIGHT, 280, INK, 's1w-r', write=True).replace('s1w-r-', 's1w-')}
    {char_svg('s1-left', LEFT, 280, INK, 's1w-l', write=True).replace('s1w-l-', 's1w-')}
    <div id="s1-sw" class="vert">{chars('《说文解字》', 's1-sw')}</div>
    <div id="s1-q" class="vert">{chars('饶，饱也。', 's1-q')}</div>
    {sub('s1-sub1', 1.0, 2.4, '鄱阳，古称饶州。')}
    {sub('s1-sub2', 4.0, 2.75, '《说文》里写：饶，饱也。')}"""
    css = """
    #s1-sw { left: 1352px; top: 214px; font-size: 34px; font-weight: 600; color: rgba(29,25,21,0.62); letter-spacing: 0.18em; }
    #s1-q { left: 1196px; top: 206px; font-size: 104px; font-weight: 900; color: #1d1915; letter-spacing: 0.1em; }"""
    js += f"""
  tl.fromTo("#s1-sw .ch", {{opacity: 0, filter: "blur(6px)"}}, {{opacity: 1, filter: "blur(0px)", duration: 0.14, stagger: 0.05, ease: "power2.out"}}, 4.1);
  tl.fromTo("#s1-q .ch", {{opacity: 0, filter: "blur(6px)"}}, {{opacity: 1, filter: "blur(0px)", duration: 0.14, stagger: 0.09, ease: "power2.out"}}, 5.15);
  tl.fromTo("#s1-left", {{color: "{INK}"}}, {{color: "{ZHU}", duration: 0.4, ease: "power2.inOut"}}, 6.2);
  tl.to(["#s1-sw", "#s1-q"], {{opacity: 0, filter: "blur(8px)", duration: 0.22, ease: "power2.in"}}, 6.8);
  tl.fromTo("#s1-right", {{x: 0, opacity: 1}}, {{x: 260, opacity: 0, duration: 0.5, ease: "power3.in"}}, 6.85);
  tl.fromTo("#s1-left", {{x: 0}}, {{x: -240, duration: 0.7, ease: "power3.inOut"}}, 6.84);
  {sub_anim('s1-sub1', 1.0, 2.4)}  {sub_anim('s1-sub2', 4.0, 2.75)}"""
    return scene('s1', 7.6, css, body, js)

# ---------------------------------------------------------------- food drawings
def porcelain(gid, fill_a='#f7f3eb', fill_b='#e2d9c8'):
    return (f'<defs><radialGradient id="{gid}" cx="45%" cy="40%" r="62%"><stop offset="0" stop-color="{fill_a}"/>'
            f'<stop offset="1" stop-color="{fill_b}"/></radialGradient></defs><circle r="258" fill="url(#{gid})"/>')

def food_liao():
    r = random.Random(11)
    out = porcelain('s2-pg1')
    out += '<defs><radialGradient id="s2-oil" cx="40%" cy="35%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>'
    items = []
    N = 44
    for k in range(N):
        rad = 192 * math.sqrt((k + 0.5) / N)
        a = k * 2.39996 + r.random() * 0.3
        x, y = math.cos(a) * rad, math.sin(a) * rad
        if k % 4 == 1:
            items.append(('pork', x, y, math.degrees(a) + 90 + r.random() * 50 - 25, 50 + r.random() * 16, 0))
        else:
            items.append(('stem', x, y, math.degrees(a) + r.random() * 70 - 35, 56 + r.random() * 30, r.random() * 10 - 5))
    items.sort(key=lambda it: 0 if it[0] == 'stem' else 1)
    for kind, x, y, rot, L, bend in items:
        g = f'<g transform="translate({x:.1f},{y:.1f}) rotate({rot:.1f})">'
        if kind == 'stem':
            h = L / 2
            g += (f'<path d="M{-h:.1f} 0 Q0 {bend:.1f} {h:.1f} 0" stroke="#4e6130" stroke-width="12" stroke-linecap="round" fill="none"/>'
                  f'<path d="M{-h:.1f} 0 Q0 {bend:.1f} {h:.1f} 0" stroke="#7f975a" stroke-width="8.5" stroke-linecap="round" fill="none"/>'
                  f'<path d="M{-h+8:.1f} -1.5 Q0 {bend-1.5:.1f} {h-8:.1f} -1.5" stroke="#b9c98f" stroke-width="2.2" stroke-linecap="round" fill="none"/>'
                  f'<circle cx="{-h:.1f}" cy="0" r="4.2" fill="#d6dfb8" stroke="#4e6130" stroke-width="1.5"/>')
        else:
            w = L
            g += (f'<rect x="{-w/2:.1f}" y="-14" width="{w:.1f}" height="28" rx="4" fill="#8a3523" stroke="#4f1f12" stroke-width="1.6"/>'
                  f'<rect x="{-w/2:.1f}" y="-14" width="{w:.1f}" height="11" rx="3" fill="#eedfc0"/>'
                  f'<rect x="{-w/2:.1f}" y="-14" width="{w:.1f}" height="4" rx="2" fill="#4a2214"/>'
                  f'<path d="M{-w/2+6:.1f} 6 L{w/2-8:.1f} 3" stroke="#b4583b" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>'
                  f'<rect x="{-w/2+6:.1f}" y="-9" width="{w*0.5:.1f}" height="3" rx="1.5" fill="#fff" opacity=".55"/>')
        out += g + '</g>'
    return out + '<circle r="250" fill="url(#s2-oil)"/>'

def fish_shape(L=150, w=11, body='rgba(248,248,244,0.8)', edge='#6b716a'):
    h = L / 2
    return (f'<path d="M{-h} 0 C{-h*0.5} {-w*1.1} {h*0.55} {-w} {h} -1 C{h*0.55} {w*0.85} {-h*0.5} {w} {-h} 0 Z" fill="{body}" stroke="{edge}" stroke-width="1.8"/>'
            f'<path d="M{-h*0.7} {-w*0.35} C{-h*0.2} {-w*0.75} {h*0.4} {-w*0.7} {h*0.75} {-w*0.35}" stroke="#c9cfc8" stroke-width="{max(1.5, w*0.25):.1f}" fill="none" stroke-linecap="round"/>'
            f'<path d="M{-h-2} 0 L{-h-w*1.5} {-w*0.95} L{-h-w*1.1} 0 L{-h-w*1.5} {w*0.95} Z" fill="rgba(214,218,212,0.85)" stroke="{edge}" stroke-width="1.3"/>'
            f'<path d="M{-h*0.85} 0.5 L{h*0.78} -0.5" stroke="#8d958d" stroke-width="1.6"/>'
            f'<circle cx="{h*0.82}" cy="{-w*0.22:.1f}" r="{max(3.2, w*0.24):.1f}" fill="#111"/>')

def food_yinyu():
    out = porcelain('s2-pg2', '#edf1ec', '#c9d4cc')
    out += ''.join(f'<circle r="{rr}" fill="none" stroke="#b9c6bd" stroke-width="1.2" opacity=".5"/>' for rr in (70, 140, 205))
    out += '<g id="s2-school">'
    k = 0
    for ring, n, rad, L in ((0, 5, 92, 168), (1, 8, 172, 196)):
        for j in range(n):
            a = j / n * math.tau + ring * 0.35
            x, y = math.cos(a) * rad, math.sin(a) * rad
            rot = math.degrees(a) + 90 + (7 if j % 2 else -5)
            out += f'<g transform="translate({x:.1f},{y:.1f}) rotate({rot:.1f})">{fish_shape(L - (j % 3) * 10, 15)}</g>'
    out += '</g>'
    return out

def food_crab():
    out = porcelain('s2-pg3')
    c = '#2c241f'
    legs = ''
    for side in (-1, 1):
        for k in range(4):
            bx, by = side * 84, -14 + k * 22
            kx, ky = side * (146 + k * 8), -46 + k * 32
            jx, jy = side * (182 + k * 6), -10 + k * 40
            tx, ty = side * (196 + k * 2), 22 + k * 44
            legs += (f'<path d="M{bx} {by} L{kx} {ky}" stroke="{c}" stroke-width="{15 - k}" stroke-linecap="round"/>'
                     f'<path d="M{kx} {ky} L{jx} {jy}" stroke="{c}" stroke-width="{12 - k}" stroke-linecap="round"/>'
                     f'<path d="M{jx} {jy} L{tx} {ty}" stroke="{c}" stroke-width="{6 - k*0.6:.1f}" stroke-linecap="round"/>')
        legs += f'<path d="M{side*56} -56 L{side*84} -96 L{side*104} -128" stroke="{c}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
        legs += (f'<g transform="translate({side*104},-128) scale({side*1.25},1.25) rotate(-24)">'
                 f'<path d="M0 8 C-30 -2 -38 -50 -20 -88 C-12 -70 -5 -60 2 -56 C4 -78 12 -92 20 -96 C30 -62 26 -16 0 8 Z" fill="{c}"/>'
                 f'<path d="M-12 -44 C-9 -56 -5 -62 0 -64" stroke="#6a6058" stroke-width="3" fill="none"/>'
                 f'<path d="M-24 -30 C-20 -16 -12 -6 -2 0" stroke="#4d443d" stroke-width="5" fill="none" opacity=".7"/></g>')
    body = (f'<path d="M-98 -6 C-100 -66 100 -66 98 -6 C96 44 52 80 0 82 C-52 80 -96 44 -98 -6 Z" fill="{c}"/>'
            f'<path d="M-98 -6 C-90 -40 -70 -54 -56 -58 L-64 -46 L-50 -50 L-58 -38" fill="none" stroke="{c}" stroke-width="6"/>'
            f'<ellipse cx="-26" cy="-22" rx="58" ry="24" transform="rotate(-12 -26 -22)" fill="#5a4f46" opacity=".45"/>'
            f'<path d="M-70 10 C-50 24 -30 30 -8 30" stroke="#4a413a" stroke-width="4" fill="none" opacity=".7"/>'
            f'<path d="M30 -30 C46 -18 60 -2 66 16" stroke="#4a413a" stroke-width="3" fill="none" opacity=".6"/>'
            f'<path d="M-16 -56 L-22 -78 M16 -56 L22 -78" stroke="{c}" stroke-width="6" stroke-linecap="round"/>'
            f'<circle cx="-22" cy="-80" r="6" fill="{c}"/><circle cx="22" cy="-80" r="6" fill="{c}"/>')
    return out + f'<g transform="translate(0,26) scale(0.94)">{legs}{body}</g>'

def food_hu():
    r = random.Random(5)
    out = (porcelain('s2-pg4') +
           '<defs><radialGradient id="s2-soup" cx="42%" cy="38%" r="65%"><stop offset="0" stop-color="#e3cca0"/>'
           '<stop offset="1" stop-color="#ad8652"/></radialGradient></defs><circle r="236" fill="url(#s2-soup)"/>')
    for k in range(7):
        a, rad = r.random() * math.tau, r.random() * 150
        out += (f'<ellipse cx="{math.cos(a)*rad:.1f}" cy="{math.sin(a)*rad:.1f}" rx="{30+r.random()*40:.1f}" ry="{8+r.random()*10:.1f}" '
                f'transform="rotate({r.random()*180:.0f} {math.cos(a)*rad:.1f} {math.sin(a)*rad:.1f})" fill="#f1e2c2" opacity=".35"/>')
    for k in range(70):
        a, rad = r.random() * math.tau, r.random() ** 0.6 * 220
        out += f'<circle cx="{math.cos(a)*rad:.1f}" cy="{math.sin(a)*rad:.1f}" r="{1+r.random()*0.8:.1f}" fill="#3b2c1f"/>'
    for k in range(36):
        a, rad = r.random() * math.tau, r.random() ** 0.7 * 205
        x, y = math.cos(a) * rad, math.sin(a) * rad
        out += f'<path d="M{x:.1f} {y:.1f} l{3+r.random()*5:.1f} {-2+r.random()*4:.1f} l{-2+r.random()*3:.1f} {2+r.random()*3:.1f} Z" fill="#b8432c"/>'
    for k in range(20):
        a, rad = r.random() * math.tau, r.random() ** 0.7 * 200
        out += (f'<circle cx="{math.cos(a)*rad:.1f}" cy="{math.sin(a)*rad:.1f}" r="{5+r.random()*3:.1f}" fill="#a9c271" '
                f'stroke="#5f7f33" stroke-width="2.6" opacity=".95"/>')
    out += '<ellipse cx="-70" cy="-90" rx="60" ry="14" transform="rotate(-28 -70 -90)" fill="#fff" opacity=".28"/>'
    return out

# ---------------------------------------------------------------- S2 食 (7.6 – 15.4), local time = global − 7.6
def s2():
    foods = [('lake', None), ('liao', food_liao()), ('yinyu', food_yinyu()), ('crab', food_crab()), ('hu', food_hu())]
    labels = [('湖', '鄱阳湖'), ('春', '藜蒿炒腊肉'), ('夏', '银鱼'), ('秋', '湖蟹'), ('冬', '鲶鱼糊')]
    starts = [1.85, 2.95, 4.0, 5.05, 6.1]        # global 9.45, 10.55, 11.6, 12.65, 13.7
    ends = [2.95, 4.0, 5.05, 6.1, 7.8]
    body = f"""    <div id="s2-paper" class="ground" style="background-image:url(assets/img/paper.png)"></div>
    {ROUGH.format(p='s2')}
    {char_svg('s2-left', LEFT, 40, ZHU, 's2-l')}
    <svg id="s2-bowl" viewBox="-350 -350 700 700">
      <circle r="268" fill="#f4efe5" id="s2-bowl-in" opacity="0"/>
      <g filter="url(#s2-rough)">
        <circle id="s2-ring" r="280" fill="none" stroke="{INK}" stroke-width="17" pathLength="100" stroke-dasharray="100 130" stroke-dashoffset="115" transform="rotate(-100)" stroke-linecap="round"/>
        <circle id="s2-ring2" r="292" fill="none" stroke="{INK}" stroke-width="4" opacity=".35" pathLength="100" stroke-dasharray="100 130" stroke-dashoffset="115" transform="rotate(-80)" stroke-linecap="round"/>
      </g>
    </svg>
    <div id="s2-photo" class="dish"><img id="s2-lake" src="assets/img/poyang-lake-birds.jpg" alt="鄱阳湖上的候鸟"><div class="tex"></div></div>
"""
    for (k, svg) in foods[1:]:
        body += f'    <div id="s2-{k}" class="dish"><svg viewBox="-260 -260 520 520"><g filter="url(#s2-rs)">{svg}</g></svg><div class="tex"></div></div>\n'
    for n, (big, name) in enumerate(labels):
        body += (f'    <div id="s2-lab{n}" class="lab"><div class="big" id="s2-big{n}">{big}</div>'
                 f'<div class="name">{chars(name, f"s2-n{n}-")}</div></div>\n')
    body += f"""    <svg id="s2-fish" viewBox="-200 -50 400 100"><g id="s2-fish-g">{fish_shape(340, 24, 'rgba(238,240,236,0.97)', '#5f665f')}</g></svg>
    <div id="s2-iris" class="ground" style="background-image:url(assets/img/lacquer.png)"></div>
    {sub('s2-sub1', 0.4, 1.95, '左边，是一口锅。')}
    {sub('s2-sub2', 2.4, 3.0, '鄱阳湖一年的鲜，都在里面。')}"""
    css = """
    #s2-bowl { position: absolute; left: 490px; top: 190px; width: 700px; height: 700px; overflow: visible; }
    .dish { position: absolute; left: 580px; top: 280px; width: 520px; height: 520px; clip-path: circle(0px at 50% 50%); }
    .dish svg { width: 520px; height: 520px; display: block; }
    .dish .tex { position: absolute; left: -700px; top: -280px; width: 1920px; height: 1080px; mix-blend-mode: multiply; opacity: 0.85; background: url(assets/img/paper.png) center / cover; }
    #s2-lake { width: 520px; height: 520px; object-fit: cover; object-position: 50% 62%; display: block; }
    .lab { position: absolute; left: 1290px; top: 300px; width: 520px; color: #1d1915; }
    .lab .big { font-size: 168px; font-weight: 900; line-height: 1; }
    .lab .name { margin-top: 34px; font-size: 50px; font-weight: 600; letter-spacing: 0.12em; }
    #s2-fish { position: absolute; left: 930px; top: 490px; width: 400px; height: 100px; overflow: visible; opacity: 0; }
    #s2-iris { clip-path: circle(0px at 1700px 540px); }"""
    js = f"""tl.fromTo("#s2-ring", {{attr: {{"stroke-dashoffset": 115}}}}, {{attr: {{"stroke-dashoffset": 0}}, duration: 0.8, ease: "power2.inOut"}}, 0.35);
  tl.fromTo("#s2-ring2", {{attr: {{"stroke-dashoffset": 115}}}}, {{attr: {{"stroke-dashoffset": 0}}, duration: 0.7, ease: "power2.inOut"}}, 0.5);
  tl.fromTo("#s2-bowl-in", {{opacity: 0}}, {{opacity: 1, duration: 0.5, ease: "power1.out"}}, 0.9);
"""
    ids = ['s2-photo'] + [f's2-{k}' for k, _ in foods[1:]]
    for n, did in enumerate(ids):
        s, e = starts[n], ends[n]
        js += f'  tl.fromTo("#{did}", {{clipPath: "circle(0px at 50% 50%)"}}, {{clipPath: "circle(262px at 50% 50%)", duration: 0.5, ease: "expo.out"}}, {s});\n'
        if n < len(ids) - 1:
            js += f'  tl.set("#{did}", {{clipPath: "circle(0px at 50% 50%)"}}, {round(starts[n+1] + 0.5, 3)});\n'
        js += (f'  tl.fromTo("#s2-big{n}", {{opacity: 0, filter: "blur(10px)"}}, {{opacity: 1, filter: "blur(0px)", duration: 0.18, ease: "power2.out"}}, {s + 0.05});\n'
               f'  tl.fromTo("#s2-lab{n} .name .ch", {{opacity: 0, filter: "blur(6px)"}}, {{opacity: 1, filter: "blur(0px)", duration: 0.13, stagger: 0.05, ease: "power2.out"}}, {s + 0.14});\n')
        if n < len(ids) - 1:
            js += f'  tl.to("#s2-lab{n}", {{opacity: 0, filter: "blur(8px)", duration: 0.15, ease: "power2.in"}}, {round(e - 0.17, 3)});\n'
        else:
            js += f'  tl.to("#s2-lab{n}", {{opacity: 0, filter: "blur(8px)", duration: 0.2, ease: "power2.in"}}, 7.1);\n'
    js += """  tl.fromTo("#s2-school", {rotation: 0, svgOrigin: "0 0"}, {rotation: 14, svgOrigin: "0 0", duration: 1.0, ease: "none"}, 4.2);
  tl.fromTo("#s2-fish", {x: 0, opacity: 0}, {opacity: 1, duration: 0.15}, 6.75);
  tl.to("#s2-fish", {x: 760, duration: 0.65, ease: "power2.in"}, 6.75);
  tl.fromTo("#s2-fish-g", {rotation: -5, svgOrigin: "0 0"}, {rotation: 5, svgOrigin: "0 0", duration: 0.16, ease: "sine.inOut", yoyo: true, repeat: 3}, 6.75);
  tl.fromTo("#s2-iris", {clipPath: "circle(0px at 1700px 540px)"}, {clipPath: "circle(2200px at 1700px 540px)", duration: 0.42, ease: "power2.in"}, 7.33);
"""
    js += '  ' + sub_anim('s2-sub1', 0.4, 1.95) + '  ' + sub_anim('s2-sub2', 2.4, 3.0)
    return scene('s2', 7.8, css, body, js)

# ---------------------------------------------------------------- S3 高 (15.4 – 24.0), local = global − 15.4
STRATA = [('秦', '公元前 221 年，置番县'), ('唐', '颜真卿任饶州刺史'), ('宋', '范仲淹知饶州'),
          ('宋', '洪迈著《容斋随笔》'), ('宋', '姜夔，留下十七首带谱的词')]
def s3():
    body = f"""    <div id="s3-lac" class="ground" style="background-image:url(assets/img/lacquer.png)"></div>
    {ROUGH.format(p='s3')}
    {char_svg('s3-right', RIGHT, 872, YUE, 's3-r')}
    <div id="s3-stack">
"""
    for n, (era, text) in enumerate(STRATA):
        body += f'      <div class="row" id="s3-row{n}" style="top:{790 - n*100}px"><span class="seal">{era}</span><span class="txt">{text}</span></div>\n'
    body += f"""    </div>
    <div id="s3-note"><div class="l1">此刻的配乐，正是姜夔的《暗香》</div><div class="l2">据宋代俗字谱复原</div></div>
    {sub('s3-sub1', 0.6, 2.0, '右边的尧，是高。', YUE)}
    {sub('s3-sub2', 2.8, 3.45, '两千多年，一层一层，垒上去。', YUE)}"""
    css = """
    #s3-stack { position: absolute; left: 150px; top: 0; width: 900px; height: 1080px; }
    .row { position: absolute; left: 0; width: 860px; height: 76px; display: flex; align-items: center; gap: 28px; border-bottom: 1.5px solid rgba(232,224,208,0.22); color: #e8e0d0; }
    .row .seal { width: 60px; height: 60px; background: #b5352a; color: #f1e9dc; font-weight: 900; font-size: 36px; display: flex; align-items: center; justify-content: center; }
    .row .txt { font-size: 38px; font-weight: 600; letter-spacing: 0.06em; }
    #s3-note { position: absolute; left: 150px; top: 238px; color: #e8e0d0; }
    #s3-note .l1 { font-size: 40px; font-weight: 600; letter-spacing: 0.06em; }
    #s3-note .l2 { margin-top: 12px; font-size: 30px; color: rgba(232,224,208,0.66); letter-spacing: 0.1em; }"""
    js = """tl.fromTo("#s3-right", {y: 160, opacity: 0, filter: "blur(10px)"}, {y: 0, opacity: 1, filter: "blur(0px)", duration: 1.0, ease: "expo.out"}, 0.15);
"""
    for n in range(5):
        js += f'  tl.fromTo("#s3-row{n}", {{y: -40, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.5, ease: "expo.out"}}, {1.6 + n*0.8});\n'
    js += """  tl.fromTo("#s3-note .l1", {opacity: 0, filter: "blur(8px)"}, {opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "power2.out"}, 5.6);
  tl.fromTo("#s3-note .l2", {opacity: 0, filter: "blur(6px)"}, {opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "power2.out"}, 5.85);
  tl.to(["#s3-stack", "#s3-note"], {opacity: 0, filter: "blur(8px)", duration: 0.3, ease: "power2.in"}, 8.15);
"""
    js += '  ' + sub_anim('s3-sub1', 0.6, 2.0) + '  ' + sub_anim('s3-sub2', 2.8, 3.45)
    return scene('s3', 8.6, css, body, js)

# ---------------------------------------------------------------- S4 饶 (24.0 – 30.0), local = global − 24
def s4():
    body = f"""    <div id="s4-lac" class="ground" style="background-image:url(assets/img/lacquer.png)"></div>
    <div id="s4-paper" class="ground" style="background-image:url(assets/img/paper.png)">
      <img id="s4-photo" src="assets/img/poyang-lake-birds.jpg" alt="鄱阳湖上的候鸟">
    </div>
    {ROUGH.format(p='s4')}
    {char_svg('s4-left', LEFT, 420, ZHU, 's4-l')}
    {char_svg('s4-right', RIGHT, 872, YUE, 's4-r')}
    <div id="s4-place" class="vert">{chars('江西 · 鄱阳', 's4-p')}</div>
    <div id="s4-seal"><span>饶</span><span>州</span></div>
    <div id="s4-credit" data-layout-ignore>图：Alastair Rae，CC BY-SA 2.0 · 曲：姜夔《暗香》</div>
    {sub('s4-subL', 0.35, 2.65, '左边是烟火，', INK, 'left:0;right:auto;width:960px;')}
    {sub('s4-subR', 1.55, 1.45, '右边是风骨。', YUE, 'left:960px;right:auto;width:960px;')}
    {sub('s4-sub8', 3.2, 1.75, '这，就是饶。')}"""
    css = """
    #s4-paper { clip-path: inset(0px 1920px 0px 0px); }
    #s4-photo { position: absolute; inset: 0; width: 1920px; height: 1080px; object-fit: cover; object-position: 50% 45%; mix-blend-mode: multiply; opacity: 0; }
    #s4-place { left: 1318px; top: 236px; font-size: 48px; font-weight: 600; color: #1d1915; letter-spacing: 0.22em; }
    #s4-seal { position: absolute; left: 1300px; top: 640px; width: 92px; height: 176px; background: #b5352a; color: #f3ece0; display: flex; flex-direction: column; align-items: center; justify-content: center; font-weight: 900; font-size: 64px; line-height: 1.05; opacity: 0; }
    #s4-credit { position: absolute; left: 96px; top: 1016px; font-size: 22px; color: rgba(29,25,21,0.78); letter-spacing: 0.04em; opacity: 0; }"""
    js = f"""tl.fromTo("#s4-paper", {{clipPath: "inset(0px 1920px 0px 0px)"}}, {{clipPath: "inset(0px 960px 0px 0px)", duration: 0.95, ease: "expo.out"}}, 0.0);
  tl.fromTo("#s4-left", {{x: -700}}, {{x: 0, duration: 0.95, ease: "expo.out"}}, 0.0);
  tl.to("#s4-paper", {{clipPath: "inset(0px 0px 0px 0px)", duration: 0.75, ease: "power3.inOut"}}, 2.95);
  tl.fromTo("#s4-right", {{x: 0, color: "{YUE}"}}, {{x: -452, color: "{INK}", duration: 0.75, ease: "power3.inOut"}}, 2.95);
  tl.fromTo("#s4-photo", {{opacity: 0}}, {{opacity: 0.42, duration: 0.9, ease: "power1.out"}}, 3.4);
  tl.fromTo("#s4-credit", {{opacity: 0}}, {{opacity: 1, duration: 0.4}}, 3.5);
  tl.set("#s4-seal", {{opacity: 1, scale: 1.14}}, 4.23);
  tl.set("#s4-seal", {{scale: 1}}, 4.3);
  tl.fromTo("#s4-place .ch", {{opacity: 0, filter: "blur(6px)"}}, {{opacity: 1, filter: "blur(0px)", duration: 0.13, stagger: 0.07, ease: "power2.out"}}, 3.7);
  {sub_anim('s4-subL', 0.35, 2.65)}  {sub_anim('s4-subR', 1.55, 1.45)}  {sub_anim('s4-sub8', 3.2, 1.75)}"""
    return scene('s4', 6.0, css, body, js)

# ---------------------------------------------------------------- root
VO = [(1, 1.0), (2, 4.0), (3, 8.0), (4, 10.0), (5, 16.0), (6, 18.2), (7, 24.3), (8, 27.2)]
VOD = {1: 2.15, 2: 2.59, 3: 1.89, 4: 3.01, 5: 1.94, 6: 3.42, 7: 2.80, 8: 1.66}
def root():
    pts, lo, hi = [], 0.5, 0.95
    pts.append({'t': 0, 'v': hi})
    for n, s in VO:
        e = s + VOD[n]
        pts += [{'t': round(s - 0.25, 2), 'v': hi}, {'t': round(s, 2), 'v': lo}, {'t': round(e - 0.1, 2), 'v': lo}, {'t': round(e + 0.25, 2), 'v': hi}]
    auto = json.dumps({'version': 1, 'lanes': [{'target': 'volume', 'points': pts}]}).replace('"', '&quot;')
    vo = '\n'.join(f'      <audio id="vo{n}" class="clip" src="assets/audio/vo-{n}.wav" data-start="{s}" data-duration="{VOD[n]}" data-track-index="11" data-volume="1"></audio>' for n, s in VO)
    hosts = [('s1', 0, 7.6), ('s2', 7.6, 7.8), ('s3', 15.4, 8.6), ('s4', 24.0, 6.0)]
    hs = '\n'.join(f'      <div id="{c}" data-composition-id="{c}" data-composition-src="compositions/{c}.html" data-start="{s}" data-duration="{d}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>' for c, s, d in hosts)
    return f"""<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>饶 · 30 秒样片</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #ece5d6; }}
      #root {{ position: relative; width: 1920px; height: 1080px; overflow: hidden; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="30" data-width="1920" data-height="1080">
{hs}
      <audio id="music" class="clip" src="assets/audio/music-anxiang.wav" data-start="0" data-duration="30" data-track-index="10" data-volume="1" data-automation="{auto}"></audio>
{vo}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
"""

(P / 'compositions').mkdir(exist_ok=True)
for name, fn in [('s1', s1), ('s2', s2), ('s3', s3), ('s4', s4)]:
    (P / 'compositions' / f'{name}.html').write_text(fn(), encoding='utf-8')
(P / 'index.html').write_text(root(), encoding='utf-8')
# characters for the font subset
txt = ''.join((P / 'compositions' / f'{n}.html').read_text(encoding='utf-8') for n in ['s1', 's2', 's3', 's4'])
cjk = sorted(set(c for c in txt if ord(c) > 0x2e80))
(pathlib.Path(str(pathlib.Path(__file__).with_name('chars.txt')))).write_text(''.join(cjk) + '0123456789 ·ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-.,', encoding='utf-8')
print('built; cjk chars:', len(cjk))
