// 顺泰建筑宣传片「在泰国建厂，你最怕什么？」
// Every frame is a pure function of time: window.renderFrame(t) sets the whole
// stage for second t. render.js steps t frame by frame and records it.
(function () {
  const TL = globalThis.TL;
  // Two cuts from one source: landscape 16:9 (index.html) and portrait 9:16 (vertical.html, <html class="v">).
  // V(a, b) picks the landscape value a or the portrait value b.
  const VERT = document.documentElement.classList.contains('v');
  const V = (a, b) => (VERT ? b : a);
  const W = V(1920, 1080), H = V(1080, 1920);
  const A = (n) => `../assets/${n}`;

  // ---------------------------------------------------------------- helpers
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const P = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, p) => a + (b - a) * p;
  const E = {
    out3: (x) => 1 - Math.pow(1 - x, 3),
    out5: (x) => 1 - Math.pow(1 - x, 5),
    in3: (x) => x * x * x,
    io3: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    back: (x) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    smooth: (x) => x * x * (3 - 2 * x),
  };
  // fade-in / fade-out window
  const win = (t, a, b, fi = 0.4, fo = 0.4) => Math.min(fi > 0 ? E.smooth(P(t, a, a + fi)) : (t >= a ? 1 : 0), fo > 0 ? 1 - E.smooth(P(t, b - fo, b)) : (t < b ? 1 : 0));
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let x = s; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }

  function el(tag, cls, parent, html, style) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (style) Object.assign(e.style, style);
    if (parent) parent.appendChild(e);
    return e;
  }
  const css = (e, o) => { for (const k in o) e.style[k] = o[k]; };
  const show = (e, on) => { e.style.display = on ? '' : 'none'; };

  // split text into per-character spans (keeps nested spans like .g)
  function split(e) {
    const walk = (node) => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          for (const c of [...n.textContent]) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; frag.appendChild(s); }
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR' && n.tagName !== 'I') walk(n);
      }
    };
    walk(e); e._chars = [...e.querySelectorAll('.ch')];
    return e;
  }
  function reveal(e, t, t0, { stagger = 0.045, dur = 0.5, dy = 22, blur = 8 } = {}) {
    e._chars.forEach((c, i) => {
      const p = E.out3(P(t, t0 + i * stagger, t0 + i * stagger + dur));
      c.style.opacity = p;
      c.style.transform = p < 1 ? `translateY(${(1 - p) * dy}px)` : 'none';
      c.style.filter = blur && p < 1 ? `blur(${(1 - p) * blur}px)` : 'none';
    });
  }
  // a block fading + sliding in
  function slideIn(e, t, t0, { dur = 0.55, dx = 0, dy = 26, fadeOut = null } = {}) {
    let p = E.out3(P(t, t0, t0 + dur));
    let o = p;
    if (fadeOut) o *= 1 - E.smooth(P(t, fadeOut[0], fadeOut[1]));
    e.style.opacity = o;
    e.style.transform = `translate(${(1 - p) * dx}px, ${(1 - p) * dy}px)`;
  }
  const searchSVG = (s, c) => `<svg width="${s}" height="${s}" viewBox="0 0 32 32"><circle cx="13.5" cy="13.5" r="9" fill="none" stroke="${c}" stroke-width="2.6"/><path d="M20.5 20.5 L28 28" stroke="${c}" stroke-width="2.8" stroke-linecap="round"/></svg>`;
  // hand-drawn marker ellipse
  function markerEllipse(cx, cy, rx, ry, seed) {
    const r = rng(seed); const n = 72, turns = 1.1, a0 = -2.4 + r() * 0.4; const pts = [];
    const w1 = r() * 6, w2 = r() * 6;
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = a0 + u * turns * Math.PI * 2;
      const k = 1 + 0.035 * Math.sin(u * 7 + w1) + 0.02 * Math.sin(u * 13 + w2) + u * 0.07;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k * (1 - u * 0.03)]);
    }
    return 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
  }
  function markerLine(x0, y0, x1, y1, seed) {
    const r = rng(seed); const n = 30; const pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n; pts.push([lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(u * 5 + r() * 2) * 2.2]); }
    return 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
  }
  function drawPath(p, t, t0, t1) { const L = p._len || (p._len = p.getTotalLength()); p.style.strokeDasharray = L; p.style.strokeDashoffset = L * (1 - E.io3(P(t, t0, t1))); p.style.opacity = t < t0 ? 0 : 0.9; }

  // ---------------------------------------------------------------- textures
  function noiseURL(size, seed, amp = 255) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const x = c.getContext('2d'); const d = x.createImageData(size, size); const r = rng(seed);
    for (let i = 0; i < d.data.length; i += 4) { const v = r() * amp; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); return c.toDataURL('image/png');
  }
  function paperURL() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); const r = rng(7);
    x.fillStyle = '#ede7dd'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) { // soft blotches
      const gx = r() * W, gy = r() * H, gr = 120 + r() * 420;
      const g = x.createRadialGradient(gx, gy, 0, gx, gy, gr);
      const dark = r() < 0.5; g.addColorStop(0, dark ? 'rgba(120,96,70,0.035)' : 'rgba(255,255,250,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
    }
    for (let i = 0; i < 2600; i++) { // fibres + specks
      x.fillStyle = `rgba(${r() < 0.5 ? '90,70,50' : '255,255,255'},${0.05 + r() * 0.08})`;
      const len = r() < 0.2 ? 6 + r() * 16 : 1 + r() * 2; x.save(); x.translate(r() * W, r() * H); x.rotate(r() * Math.PI); x.fillRect(0, 0, len, 1); x.restore();
    }
    const g = x.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(70,50,30,0.12)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    return c.toDataURL('image/jpeg', 0.92);
  }

  // ---------------------------------------------------------------- stage
  const stage = document.getElementById('stage');
  const bgNight = el('div', 'layer', stage); bgNight.id = 'bg-night';
  const PAPER = paperURL();
  const scenes = [];
  const scene = (id, t0, t1, update) => { const s = el('section', null, stage); s.id = id; scenes.push({ el: s, t0, t1, update }); return s; };
  const F = { hudTheme: 'dark', hudOpacity: 1, hudLow: false, hudBlink: false, hudXform: null, fade: 0, shake: [0, 0] };

  // ================================================================ OPEN 0–15
  const open = scene('open', TL.S.open[0], TL.S.open[1], updOpen);
  const oWrap = el('div', 'layer', open);
  const clock = el('div', 'abs clock', oWrap, `<div class="hm">02<em>:</em>47<span style="font:500 24px/1 'DMSans';letter-spacing:.12em;color:rgba(242,240,236,.5);margin-left:14px">AM</span></div><div class="where">泰国 · 罗勇府</div>`);
  const hist = TL.Q.map((q) => el('div', 'abs hist', oWrap, `${searchSVG(22, 'rgba(242,240,236,.4)')}<span>${q.text}</span>`));
  const box = el('div', 'abs box', oWrap, `${searchSVG(32, 'rgba(242,240,236,.5)')}<span class="txt"></span><span class="caret"></span>`);
  const boxTxt = box.querySelector('.txt'), caret = box.querySelector('.caret');
  const flurry = TL.FLURRY.map((f) => el('div', 'abs flurry', oWrap, f.text));

  // portrait: the worries crowd the space above and below the search box
  const FLV = [[0.28, 0.215], [0.74, 0.255], [0.25, 0.64], [0.76, 0.665], [0.36, 0.745], [0.66, 0.175], [0.72, 0.775], [0.42, 0.29]];
  function updOpen(lt, t) {
    F.hudTheme = 'dark';
    css(clock, { opacity: win(t, 0.5, 15, 0.8, 0) });
    // current query in the box
    let cur = null; for (const q of TL.Q) if (t >= q.start && t < q.enter + 0.16) cur = q;
    let txt = '';
    if (cur) { for (const [ft, s] of cur.frames) if (t >= ft) txt = s; if (t >= cur.enter) txt = ''; }
    const typing = !!cur && t < cur.enter;
    boxTxt.textContent = txt || (t < TL.Q[0].start ? '' : '');
    if (!txt && t < TL.Q[0].start + 0.05) { boxTxt.textContent = '搜索'; boxTxt.style.color = 'rgba(242,240,236,.3)'; } else boxTxt.style.color = '';
    caret.style.opacity = typing ? 1 : (Math.floor(t * 2.2) % 2 ? 0.0 : 1);
    const bx = TL.Q.some((q) => t >= q.enter && t < q.enter + 0.14);
    box.style.borderColor = bx ? 'rgba(194,161,137,.9)' : '';
    css(box, { opacity: win(t, 0.55, 15, 0.6, 0) });
    // history stack
    TL.Q.forEach((q, i) => {
      const e = E.out3(P(t, q.enter, q.enter + 0.38));
      let k = 0; for (let j = i + 1; j < TL.Q.length; j++) k += E.out3(P(t, TL.Q[j].enter, TL.Q[j].enter + 0.38));
      const BT = V(520, 1000); // search box top
      const y = lerp(BT + 20, BT - 80, e) - k * 58;
      hist[i].style.top = y + 'px';
      hist[i].style.opacity = e * Math.max(0.16, 0.92 - 0.15 * k);
      show(hist[i], t >= q.enter);
    });
    // the flurry: everything else on the boss's mind
    TL.FLURRY.forEach((f, i) => {
      const p = E.out3(P(t, f.t, f.t + 0.3));
      const dx = Math.sin(t * 0.9 + i * 1.7) * 6, dy = Math.cos(t * 0.7 + i) * 5;
      const [fx, fy] = VERT ? FLV[i] : [f.x, f.y];
      css(flurry[i], { left: fx * W + 'px', top: fy * H + 'px', opacity: p * 0.95, transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${lerp(1.15, 1, p)})`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : 'none' });
      show(flurry[i], t >= f.t);
    });
    // pressure: the frame shakes, everything darkens, hard cut to black
    const press = P(t, 12.9, TL.OPEN_BLACKOUT);
    const r = rng(Math.floor(t * 30) + 11);
    oWrap.style.transform = press > 0 ? `translate(${(r() - 0.5) * 7 * press}px, ${(r() - 0.5) * 5 * press}px) scale(${1 + press * 0.03})` : 'none';
    oWrap.style.filter = press > 0 ? `brightness(${1 - press * 0.35})` : 'none';
    F.hudLow = TL.meterAt(t) < 30;
    F.hudBlink = t > 11.6 && t < TL.OPEN_BLACKOUT;
    if (t >= TL.OPEN_BLACKOUT) F.fade = 1;
    F.hudOpacity = win(t, 0.6, 15, 0.6, 0);
  }

  // ================================================================ TITLE 15–20
  const title = scene('title', TL.S.title[0], TL.S.title[1], updTitle);
  const tWrap = el('div', 'layer', title);
  const tl1 = split(el('div', 'center-stack l1', tWrap, '在泰国建厂，', { top: V(330, 750) + 'px' }));
  const tl2 = split(el('div', 'center-stack l2', tWrap, '你最<span class="g">怕</span>什么？', { top: V(478, 898) + 'px' }));
  const trule = el('div', 'rule', tWrap, null, { top: V(676, 1096) + 'px' });
  const ten = el('div', 'center-stack en', tWrap, V('BUILDING A FACTORY IN THAILAND · WHAT SCARES YOU MOST', 'BUILDING A FACTORY IN THAILAND<br>WHAT SCARES YOU MOST'), { top: V(718, 1138) + 'px' });
  function updTitle(lt) {
    F.hudTheme = 'dark'; F.hudLow = true;
    reveal(tl1, lt, 0.08, { stagger: 0.07, dur: 0.8, blur: 14, dy: 16 });
    reveal(tl2, lt, 0.62, { stagger: 0.08, dur: 0.8, blur: 14, dy: 16 });
    const w = 300 * E.io3(P(lt, 1.5, 2.3)); css(trule, { width: w + 'px', marginLeft: -w / 2 + 'px' });
    ten.style.opacity = E.smooth(P(lt, 2.0, 2.8)) * 1;
    css(tWrap, { transform: `scale(${1 + lt * 0.006})`, opacity: 1 - E.smooth(P(lt, 4.45, 4.95)) });
    F.hudOpacity = 0.55;
  }

  // ================================================================ MANIFESTO 20–25
  const man = scene('manifesto', TL.S.manifesto[0], TL.S.manifesto[1], updMan);
  const mWrap = el('div', 'layer', man);
  const M1T = V(400, 800), M1UP = V(300, 600);
  const m1 = split(el('div', 'center-stack m1', mWrap, `这部片子，${V('', '<br>')}不说我们<span class="strike">多专业、多强大<i></i></span>。`, { top: M1T + 'px' }));
  const strikeI = m1.querySelector('.strike i');
  const m2 = split(el('div', 'center-stack m2', mWrap, `你怕什么，${V('', '<br>')}我们就<span class="g">拿出什么</span>。`, { top: V(468, 870) + 'px' }));
  const m3 = el('div', 'center-stack m3', mWrap, '5 个担心 &nbsp;·&nbsp; 5 份证据', { top: V(660, 1210) + 'px' });
  function updMan(lt) {
    F.hudTheme = 'dark'; F.hudLow = true; F.hudOpacity = 0.55;
    reveal(m1, lt, 0.15, { stagger: 0.04, dur: 0.5, blur: 8 });
    strikeI.style.transform = `scaleX(${E.io3(P(lt, 1.45, 1.85))})`;
    const up = E.io3(P(lt, 2.2, 2.7));
    css(m1, { top: lerp(M1T, M1UP, up) + 'px', opacity: 1 - up * 0.62 });
    reveal(m2, lt, 2.45, { stagger: 0.055, dur: 0.6, blur: 10 });
    m3.style.opacity = E.smooth(P(lt, 3.4, 3.9));
    mWrap.style.opacity = 1 - E.smooth(P(lt, 4.55, 4.98));
  }

  // ================================================================ CHAPTERS
  const CH = [
    { fear: '「钱打过去，<br>人找不到了。」', q: 1, title: '泰国商业发展厅（DBD）· 公司注册证书', answer: '查得到，也找得到。' },
    { fear: '「我说的，<br>泰国工人听不懂。」', q: 2, title: '三种语言 · 一份业主名单', answer: '你说中文就行。剩下的，我们去说。',
      answerV: '你说中文就行。<br>剩下的，我们去说。' },
    { fear: '「装修一家，水电一家，机电一家。<br>出了事，三家互相推。」', q: 3, title: '6 个项目，各做了哪几样', answer: '一个项目，一个负责人。出了事，只找一家。',
      fearV: '「装修一家，水电一家，<br>机电一家。<br>出了事，三家互相推。」', answerV: '一个项目，一个负责人。<br>出了事，只找一家。' },
    { fear: '「变电站、冷水机组、数据中心……<br>他们真干过吗？」', q: 4, title: '机电安装 · 项目现场', answer: '这些不是图库。是我们装的。',
      fearV: '「变电站、冷水机组、<br>数据中心……<br>他们真干过吗？」', answerV: '这些不是图库。<br>是我们装的。' },
    { fear: '「我人在国内。<br>工地什么样，我根本看不见。」', q: 5, title: '项目现场 · 实拍', answer: '看得见，才放心。',
      fearV: '「我人在国内。<br>工地什么样，<br>我根本看不见。」' },
  ];
  if (VERT) CH.forEach((c) => { if (c.fearV) c.fear = c.fearV; if (c.answerV) c.answer = c.answerV; });
  const BUILD = [buildC1, buildC2, buildC3, buildC4, buildC5];
  CH.forEach((c, i) => {
    const t0 = TL.S.ch[i];
    const sec = scene('ch' + (i + 1), t0, t0 + TL.CH_LEN, null);
    // fear (night)
    const fear = el('div', 'layer fear', sec);
    const num = el('div', 'num', fear, '0' + (i + 1));
    const tag = el('div', 'abs tag', fear, `<span>担心 0${i + 1} / 05</span><i></i><span>FEAR</span>`);
    const quote = split(el('div', 'abs quote', fear, c.fear));
    const lines = (c.fear.match(/<br>/g) || []).length + 1;
    const qs = el('div', 'abs q-search', fear, `${searchSVG(24, 'rgba(242,240,236,.45)')}<span>${TL.Q[c.q].text}</span>`, { top: V(392 + lines * 115, 800 + lines * 102) + 46 + 'px' });
    // evidence (paper)
    const sheet = el('div', 'sheet paper', sec, null, { backgroundImage: `url(${PAPER})` });
    const head = el('div', 'head', sheet, `<div class="k">证据 <b>0${i + 1}</b> / 05</div><i></i><div class="t">${c.title}</div>`);
    const body = el('div', 'layer', sheet);
    const upd = BUILD[i](body, sheet);
    const arule = el('div', 'answer-rule', sheet);
    const ans = split(el('div', 'answer', sheet, c.answer));
    const stamp = el('div', 'stamp', sheet, '<div class="zh">已回答</div><div class="en">ANSWERED</div>');
    c._stamp = stamp; c._ans = ans;
    scenes[scenes.length - 1].update = (lt, t) => {
      // night part
      reveal(quote, lt, 0.28, { stagger: 0.034, dur: 0.55, blur: 9 });
      tag.style.opacity = E.smooth(P(lt, 0.05, 0.5));
      qs.style.opacity = E.smooth(P(lt, 1.25, 1.7)) * 0.95;
      css(num, { opacity: E.smooth(P(lt, 0, 0.8)), transform: `translateX(${-lt * 6}px)` });
      fear.style.transform = `scale(${1 + lt * 0.008})`;
      // the paper slides over the fear, and later off the top
      const inP = E.io3(P(lt, 2.95, 3.5)), outP = E.in3(P(lt, 14.5, 15.0));
      const sy = (1 - inP) * H - outP * H;
      const sk = P(lt, TL.CH_STAMP, TL.CH_STAMP + 0.22); const r = rng(Math.floor(lt * 60) + i * 99);
      const shake = sk > 0 && sk < 1 ? (1 - sk) * 7 : 0;
      sheet.style.transform = `translate(${(r() - 0.5) * shake}px, ${sy + (r() - 0.5) * shake}px)`;
      show(sheet, lt > 2.9);
      head.style.opacity = E.smooth(P(lt, 3.35, 3.8));
      upd(lt, t);
      // answer + stamp
      arule.style.transform = `scaleX(${E.io3(P(lt, TL.CH_ANSWER - 0.25, TL.CH_ANSWER + 0.35))})`;
      reveal(ans, lt, TL.CH_ANSWER, { stagger: 0.04, dur: 0.45, blur: 6, dy: 16 });
      const sp = P(lt, TL.CH_STAMP, TL.CH_STAMP + 0.16);
      css(stamp, { opacity: sp > 0 ? 0.92 * E.out3(sp) : 0, transform: `rotate(-8deg) scale(${lerp(1.9, 1, E.out3(sp))})` });
      // HUD theme: dark on the night part, light on paper (C5's wall is dark)
      F.hudTheme = lt > 3.25 && lt < 14.85 ? 'light' : 'dark';
      if (i === 4 && lt > 3.45 && lt < 8.0) F.hudTheme = 'dark';
      F.hudLow = TL.meterAt(t) < 25;
      F.hudPlus = { t0: t0 + TL.CH_ANSWER + 0.62, v: TL.CH_GAIN[i] };
    };
  });

  // ---------------- C1: the DBD certificate
  function buildC1(body) {
    const v = el('div', 'viewer', body, null, { transform: 'rotate(-1.2deg)' });
    const cam = el('div', 'cam', v);
    el('img', null, cam).src = A('cert-dbd.png');
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 1310 1853'); cam.appendChild(svg);
    const mk = (d, w = 6) => { const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); p.setAttribute('class', 'mark'); p.setAttribute('stroke-width', w); svg.appendChild(p); return p; };
    const mReg = mk(markerEllipse(621, 521, 106, 31, 3));
    const mCap = mk(markerEllipse(409, 811, 114, 28, 5));
    const mAddr = mk(markerLine(392, 884, 1030, 881, 8), 5);
    const m27 = mk(markerEllipse(432, 908, 48, 27, 9));
    const mQR = mk(markerEllipse(1198, 1724, 74, 70, 12), 7);
    const co = el('div', 'callouts', body);
    const c1 = el('div', 'co', co, `<div class="l">法人注册号 · REGISTRATION NO.</div><div class="v"></div><div class="s">泰国商业发展厅（DBD）· 罗勇府注册处 签发</div>`);
    const c1v = c1.querySelector('.v');
    // portrait: the registration number stays; "on record" then "verify" share one slot below it
    const slot = VERT ? el('div', null, co, null, { position: 'relative' }) : co;
    const c2 = el('div', 'co', slot, `<div class="l">登记信息 · ON RECORD</div><div class="grid">
      <div class="gk">注册资本</div><div class="gv">5,000,000 泰铢</div>
      <div class="gk">注册地址</div><div class="gv" style="font-size:28px">罗勇府 Pluak Daeng 县 · 998/103 Moo 4</div>
      <div class="gk r27">经营范围</div><div class="gv r27">27 项</div></div>`);
    const r27 = [...c2.querySelectorAll('.r27')];
    const c3 = el('div', 'co', slot, `<div class="l">怎么核验 · VERIFY</div><div class="big">扫证书上的二维码，或登录 DBD 官网<br><b style="font-family:JBMono">dbd.go.th</b>，输入注册号查询。</div>`,
      VERT ? { position: 'absolute', left: '0px', right: '0px', top: '0px' } : null);
    const [VCX, VCY] = V([400, 345], [468, 260]); // centre of the certificate viewer
    const K = [[3.2, 655, 600, 0.6], [3.95, 655, 600, 0.6], [4.55, 612, 524, 1.12], [5.95, 612, 524, 1.12], [6.5, 640, 850, 0.86], [8.15, 640, 850, 0.86], [8.75, 1005, 1728, 1.45], [10.9, 1005, 1728, 1.45], [11.9, 655, 930, 0.41]];
    function camAt(lt) {
      if (lt <= K[0][0]) return K[0].slice(1);
      for (let i = 1; i < K.length; i++) if (lt < K[i][0]) { const a = K[i - 1], b = K[i]; const p = E.io3(P(lt, a[0], b[0])); return [lerp(a[1], b[1], p), lerp(a[2], b[2], p), Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), p))]; }
      return K[K.length - 1].slice(1);
    }
    return (lt) => {
      const [fx, fy, s] = camAt(lt);
      cam.style.transform = `translate(${VCX - fx * s}px, ${VCY - fy * s}px) scale(${s})`;
      drawPath(mReg, lt, 4.45, 4.95); drawPath(mCap, lt, 6.45, 6.85); drawPath(mAddr, lt, 6.85, 7.25); drawPath(m27, lt, 7.3, 7.65); drawPath(mQR, lt, 8.85, 9.3);
      slideIn(c1, lt, 4.4); slideIn(c2, lt, 6.4, VERT ? { fadeOut: [8.5, 8.8] } : {}); slideIn(c3, lt, 8.85);
      r27.forEach((e) => (e.style.opacity = E.smooth(P(lt, 7.3, 7.7))));
      const n = clamp(Math.floor((lt - TL.C1_REG_TYPE) * TL.C1_REG_CPS) + 1, 0, TL.REG_NO.length);
      c1v.textContent = lt < TL.C1_REG_TYPE ? ' ' : TL.REG_NO.slice(0, n) + (n < TL.REG_NO.length ? '▍' : '');
    };
  }

  // ---------------- C2: three languages, the owners we built for
  function buildC2(body) {
    const pa = el('div', 'layer', body);
    const rows = [
      ['zh', '中文 · 跟你', '顺泰建筑工程有限公司', V(262, 470)],
      ['th', '泰语 · 跟工人', `บริษัท ชุนไท่ คอนสตรัคชั่น${V(' ', '<br>')}เอ็นจิเนียริ่ง จำกัด`, V(410, 660)],
      ['en', '英文 · 跟图纸和设备', `CHUN THAI CONSTRUCTION${V(' ', '<br>')}ENGINEERING CO., LTD.`, V(556, 880)],
    ].map(([k, lab, val, top]) => { const r = el('div', 'lang-row ' + k, pa, `<div class="lk">${lab}</div><div class="lv">${val}</div>`, { top: top + 'px' }); return r; });
    const zhv = split(rows[0].querySelector('.lv'));
    const cap = el('div', 'lang-cap', pa, '同一家公司，三种语言。', { top: V(700, 1140) + 'px' });
    const pb = el('div', 'layer', body);
    const ro = el('div', 'roster', pb, `<div class="rh">做过的项目业主 · PROJECT OWNERS</div>`);
    const owners = [['幸运科技汽车配件', '春武里'], ['卓越新能源', '罗勇'], ['瀚兴', '罗勇'], ['加文 JIAWEN', '罗勇'], ['建霖', '罗勇'], ['秦淮数据', '泰国']];
    const rr = owners.map(([n, p]) => el('div', 'rr', ro, `<div class="n">${n}</div><div class="p">${p}</div>`));
    const rh = ro.querySelector('.rh');
    const pr = el('div', 'print', pb, `<div class="ph" style="width:${V(736, 700)}px;height:${V(532, 506)}px"><img src="${A('lucky-mep-plan.jpg')}" style="object-fit:contain;background:#fff"></div><div class="lb"><span>幸运科技项目 · 机电及管线平面布置图</span><span>DRAWING</span></div>`, { left: V(1000, 178) + 'px', top: V(176, 400) + 'px' });
    const tape = el('div', 'tape', pr, null, { left: V(320, 300) + 'px', top: '-16px', transform: 'rotate(-3deg)' });
    const cap2 = el('div', 'c2-cap', pb, '这 6 个项目的业主，大多和你一样——<b>从中国来泰国开厂</b>。');
    return (lt) => {
      // part A
      rows.forEach((r, i) => { const t0 = 3.55 + i * 0.6; r.querySelector('.lk').style.opacity = E.smooth(P(lt, t0, t0 + 0.4)); if (i) slideIn(r.querySelector('.lv'), lt, t0 + 0.05, { dy: 0, dx: -30 }); });
      reveal(zhv, lt, 3.6, { stagger: 0.04, dur: 0.45, blur: 6 });
      slideIn(cap, lt, 5.45, { dy: 14 });
      const outA = E.io3(P(lt, 6.55, 6.95)); css(pa, { opacity: 1 - outA, transform: `translateX(${-60 * outA}px)` }); show(pa, lt < 7);
      // part B
      show(pb, lt > 6.85);
      rh.style.opacity = E.smooth(P(lt, 6.95, 7.3));
      rr.forEach((r, i) => slideIn(r, lt, 7.1 + i * 0.16, { dy: 18 }));
      const d = E.out3(P(lt, 7.55, 7.95));
      css(pr, { opacity: d, transform: `rotate(${lerp(7, 2, d)}deg) translateY(${(1 - d) * -50}px) scale(${lerp(1.12, 1, d)})` });
      tape.style.opacity = E.smooth(P(lt, 7.95, 8.15));
      slideIn(cap2, lt, 9.3, { dy: 14 });
    };
  }

  // ---------------- C3: who did what — the matrix
  function buildC3(body) {
    const mx = el('div', 'mx', body);
    const hd = el('div', 'hd', mx, (VERT ? ['项目 · 地点 · 规模', '室内外装修', '水电安装', '机电安装'] : ['项目', '地点 · 规模', '室内外装修', '水电安装', '机电安装']).map((x) => `<div>${x}</div>`).join(''));
    const ns = 'http://www.w3.org/2000/svg';
    const cells = [];
    const rows = TL.MATRIX.map((m, i) => {
      const r = el('div', 'r', mx, VERT ? `<div class="np"><div class="n">${m[0]}</div><div class="p">${m[1]}</div></div>` : `<div class="n">${m[0]}</div><div class="p">${m[1]}</div>`);
      cells[i] = m[2].map((on) => {
        const c = el('div', null, r);
        if (!on) return { dash: el('span', 'dash', c) };
        const s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 52 52'); s.setAttribute('class', 'ck'); c.appendChild(s);
        s.innerHTML = '<circle cx="26" cy="26" r="24" fill="#152534"/><path d="M15 27 L23 34 L37 18" fill="none" stroke="#ede7dd" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>';
        return { svg: s, circ: s.querySelector('circle'), tick: s.querySelector('path') };
      });
      return r;
    });
    const sum = split(el('div', 'mx-sum', body, '6 个项目，<span class="g">没有一个只做一样。</span>', { top: V(762, 1150) + 'px' }));
    const scope = '建筑工程总承包 · 室内外装饰装修设计与施工 · 电气 · 机械 · 给排水 · 空调通风 · 通信 · 安防 · 消防 · 环保工程 · 建筑装修材料与设备供应';
    const tk = el('div', 'ticker', body);
    const tkIn = el('div', 'tk', tk, (`<b>注册经营范围 · 27 项</b>${scope}`).repeat(3));
    return (lt) => {
      hd.style.opacity = E.smooth(P(lt, 3.5, 3.9));
      rows.forEach((r, i) => slideIn(r, lt, TL.C3_ROW0 + i * TL.C3_ROW_DT, { dy: 16, dur: 0.45 }));
      TL.MATRIX.forEach((m, i) => m[2].forEach((on, j) => {
        const t0 = TL.C3_ROW0 + i * TL.C3_ROW_DT + 0.32 + j * TL.C3_CHECK_DT; const c = cells[i][j];
        if (!on) { c.dash.style.opacity = E.smooth(P(lt, t0, t0 + 0.2)); return; }
        const p = P(lt, t0, t0 + 0.22);
        c.svg.style.transform = `scale(${p > 0 ? E.back(p) : 0})`; c.svg.style.opacity = p > 0 ? 1 : 0;
        drawPath(c.tick, lt, t0 + 0.08, t0 + 0.3); c.tick.style.opacity = 1;
      }));
      reveal(sum, lt, 7.25, { stagger: 0.045, dur: 0.45, blur: 6 });
      const ti = E.out3(P(lt, 8.9, 9.4));
      tk.style.transform = `translateY(${(1 - ti) * 70}px)`; tk.style.opacity = ti;
      tkIn.style.transform = `translateX(${-80 - Math.max(0, lt - 8.9) * 125}px)`;
    };
  }

  // ---------------- C4: equipment we installed
  function buildC4(body) {
    const pile = el('div', 'layer', body);
    const items = [
      ['zhuoyue-substation.jpg', '变电站 · 卓越新能源', 'SUBSTATION'], ['site-33.jpg', '干式变压器', 'TRANSFORMER'], ['site-31.jpg', '母线排', 'BUSBAR'],
      ['site-19.jpg', '高低压配电柜', 'SWITCHGEAR'], ['site-32.jpg', '冷水机组', 'CHILLER'], ['site-35.jpg', '冷却塔', 'COOLING TOWER'], ['site-22.jpg', '水泵管组', 'PUMP SKID'],
    ];
    const rots = [-5, 3, -2.5, 4, -3, 2.5, -4];
    const prints = items.map(([img, lab, en], i) => {
      const p = el('div', 'print', pile, `<div class="ph" style="width:${V(276, 220)}px;height:${V(368, 293)}px"><img src="${A(img)}"></div><div class="lb"><span>${lab}</span></div>`);
      // landscape: one row of seven; portrait: four over three
      const [cx, cy] = VERT ? (i < 4 ? [175 + i * 243, 600 + (i % 2) * 34] : [297 + (i - 4) * 243, 1010 + (i % 2) * 34]) : [250 + i * 237, i % 2 ? 560 : 492];
      css(p, { left: cx - V(150, 122) + 'px', top: cy - V(215, 178) + 'px' }); p._rot = rots[i];
      el('div', null, p, en, { position: 'absolute', right: '10px', top: '22px', font: "600 12px/1 'JBMono'", letterSpacing: '.18em', color: '#fff', background: 'rgba(21,37,52,.82)', padding: '6px 8px' });
      return p;
    });
    const hero = el('div', 'print', body, `<div class="ph" style="width:${V(450, 600)}px;height:${V(600, 400)}px"><img src="${A('qinhuai-dc-site.jpg')}"></div><div class="lb"><span>秦淮数据中心 A 区 · 项目现场</span><span>SITE</span></div>`, { left: V(196, 72) + 'px', top: V(150, 400) + 'px' });
    const hd = el('div', 'hero-data', body, `<div class="hk">项目 · DATA CENTRE</div><div class="ht">秦淮数据中心 A 区</div>
      <div class="hr"><div class="a">占地面积</div><div class="b">6,000 ㎡</div></div>
      <div class="hr"><div class="a">施工内容</div><div class="b">水电安装 · 室内装修</div></div>
      <div class="hr"><div class="a">合同金额</div><div class="b">1,890 万泰铢</div></div>
      <div class="hc">数据中心，是对水电管线要求最严的那一类工程。</div>`);
    const hk = hd.querySelector('.hk'), ht = split(hd.querySelector('.ht')), hrs = [...hd.querySelectorAll('.hr')], hc = hd.querySelector('.hc');
    return (lt) => {
      prints.forEach((p, i) => {
        const t0 = TL.C4_PRINT0 + i * TL.C4_PRINT_DT; const d = P(lt, t0, t0 + 0.3);
        css(p, { opacity: d > 0 ? Math.min(1, d * 3) : 0, transform: `translateY(${(1 - E.out3(d)) * -70}px) rotate(${p._rot + (1 - E.out3(d)) * 9}deg) scale(${lerp(1.22, 1, E.back(d))})` });
      });
      const back = E.io3(P(lt, TL.C4_HERO - 0.1, TL.C4_HERO + 0.45));
      css(pile, { transform: `scale(${(1 + (lt - 3.2) * 0.006) * lerp(1, 0.86, back)}) translateY(${-30 * back}px)`, filter: back > 0 ? `blur(${back * 5}px)` : 'none', opacity: 1 - back * 0.82 });
      const d = E.out3(P(lt, TL.C4_HERO, TL.C4_HERO + 0.4));
      css(hero, { opacity: d, transform: `rotate(${lerp(-6, -1.5, d)}deg) translateY(${(1 - d) * 60}px) scale(${lerp(1.08, 1, d)})` });
      show(hero, lt > TL.C4_HERO - 0.05);
      hk.style.opacity = E.smooth(P(lt, TL.C4_HERO + 0.25, TL.C4_HERO + 0.6));
      reveal(ht, lt, TL.C4_HERO + 0.3, { stagger: 0.04, dur: 0.45, blur: 6 });
      hrs.forEach((r, i) => slideIn(r, lt, TL.C4_HERO + 0.65 + i * 0.22, { dy: 14, dur: 0.4 }));
      slideIn(hc, lt, TL.C4_HERO + 1.45, { dy: 12 });
    };
  }

  // ---------------- C5: the wall of site photos, then render vs. reality
  function buildC5(body) {
    const wall = el('div', 'wall', body);
    const wallIn = el('div', 'layer', wall);
    const imgs = ['site-16', 'site-17', 'site-18', 'site-19', 'site-20', 'site-21', 'site-22', 'site-23', 'site-24', 'site-25', 'site-28', 'site-29', 'site-30', 'site-31', 'site-32', 'site-33', 'site-34', 'site-35', 'jianlin-steel-stud-partition', 'jianlin-aerial-platform', 'qinhuai-dc-site', 'zhuoyue-substation', 'roof-cooling-tower', 'chiller-units'];
    const order = imgs.map((_, i) => i); const r = rng(42); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const times = TL.wallTimes();
    const tiles = imgs.map((n, k) => { const tl = el('div', 'tile', wallIn, `<img src="${A(n + '.jpg')}">`, { left: V((k % 8) * 240, (k % 4) * 270) + 'px', top: V(Math.floor(k / 8) * 360, Math.floor(k / 4) * 320) + 'px' }); tl._t = times[order.indexOf(k)]; return tl; });
    el('div', 'layer', wall, null, { background: `linear-gradient(180deg, rgba(6,12,18,.72) 0%, rgba(6,12,18,0) ${V(230, 420)}px)` });
    const dim = el('div', 'dim', wall);
    const wcap = el('div', 'wcap', wall, `<div class="a">你不在的时候，${V('', '<br>')}现场是这个样子。</div><div class="b">片中所有工地画面 · 均来自顺泰项目现场</div>`);
    const wa = split(wcap.querySelector('.a')), wb = wcap.querySelector('.b');
    const cmp = el('div', 'layer', body);
    const mkPrint = (img, w, h, lab, en, left, top) => el('div', 'print', cmp, `<div class="ph" style="width:${w}px;height:${h}px"><img src="${A(img)}"></div><div class="lb"><span>${lab}</span><span>${en}</span></div>`, { left: left + 'px', top: top + 'px' });
    const pR = mkPrint('hanxing-office-render.jpg', ...V([620, 426], [560, 385]), '瀚兴项目 · 办公楼', 'RENDER', ...V([168, 214], [72, 400]));
    const pA = mkPrint('lucky-factory-completed.jpg', 560, 315, '幸运科技项目 · 厂房', 'AS BUILT', ...V([872, 176], [110, 905]));
    const pB = mkPrint('jiawen-facade-completed.jpg', ...V([300, 533], [270, 480]), '加文项目 · 厂房', 'AS BUILT', ...V([1488, 150], [720, 420]));
    const at = (x, y) => ({ left: x + 'px', top: y + 'px' });
    const sR = el('div', 'stamp grey', cmp, '<div class="zh">效果图</div><div class="en">RENDERING</div>', at(...V([520, 250], [360, 440])));
    const sA = el('div', 'stamp', cmp, '<div class="zh">完工实景</div><div class="en">AS BUILT</div>', at(...V([1160, 420], [420, 1140])));
    const sB = el('div', 'stamp', cmp, '<div class="zh">完工实景</div><div class="en">AS BUILT</div>', at(...V([1520, 205], [735, 450])));
    [sA, sB].forEach((s) => s.querySelector('.zh').style.letterSpacing = '.06em');
    const cap = el('div', 'c5-cap', cmp, '效果图，我们<b>标明是效果图</b>。完工了的，给你看<b>实景</b>。');
    const drop = (e, t0, lt, rot) => { const d = E.out3(P(lt, t0, t0 + 0.35)); css(e, { opacity: d, transform: `rotate(${lerp(rot + 7, rot, d)}deg) translateY(${(1 - d) * -60}px) scale(${lerp(1.14, 1, d)})` }); };
    const slam = (e, t0, lt, rot, sc = 1) => { const p = P(lt, t0, t0 + 0.16); css(e, { opacity: p > 0 ? 0.9 * E.out3(p) : 0, transform: `rotate(${rot}deg) scale(${sc * lerp(1.9, 1, E.out3(p))})` }); };
    return (lt) => {
      tiles.forEach((tl) => { const p = P(lt, tl._t, tl._t + 0.2); css(tl, { opacity: p > 0 ? 1 : 0, transform: `scale(${lerp(1.12, 1, E.out3(p))})`, filter: p < 1 && p > 0 ? `brightness(${lerp(2.2, 1, p)})` : 'none' }); });
      wallIn.style.transform = `scale(${1 + Math.max(0, lt - 3.4) * 0.012})`;
      dim.style.opacity = E.smooth(P(lt, 5.7, 6.2));
      reveal(wa, lt, 5.95, { stagger: 0.045, dur: 0.5, blur: 8 });
      wb.style.opacity = E.smooth(P(lt, 6.7, 7.1));
      wall.style.opacity = (lt < 3.4 ? 0 : 1) * (1 - E.smooth(P(lt, 7.72, 7.95)));
      show(wall, lt > 3.35 && lt < 7.96);
      show(cmp, lt > 7.9);
      drop(pR, 8.0, lt, -2.5); slam(sR, 8.5, lt, -10, 1);
      drop(pA, 8.85, lt, 1.8); drop(pB, 9.1, lt, -2.2);
      slam(sA, 9.45, lt, -7, 0.86); slam(sB, 9.7, lt, 6, 0.86);
      slideIn(cap, lt, 10.15, { dy: 14 });
    };
  }

  // ================================================================ TWIST 100–115
  const tw = scene('twist', TL.S.twist[0], TL.S.twist[1], updTwist);
  const twWrap = el('div', 'layer', tw);
  const twSmall = el('div', 'center-stack t-small', twWrap, '五个担心 · 全部回答完了', { top: V(520, 830) + 'px' });
  const twBig = split(el('div', 'center-stack t-big', twWrap, `为什么，${V('', '<br>')}还不是 100%？`, { top: V(590, 900) + 'px' }));
  const twMid = split(el('div', 'center-stack t-mid', twWrap, '我们不会跟你说——', { top: V(500, 830) + 'px' }));
  const twQuote = split(el('div', 'center-stack t-quote', twWrap, `“交给我们，${V('', '<br>')}你什么都不用管”`, { top: V(580, 910) + 'px' }));
  const twNote = split(el('div', 'center-stack t-note', twWrap, '这话，不实在。', { top: V(760, 1170) + 'px' }));
  const BBW = V(1400, 936), B20 = (BBW - 8) * 0.2 + 8; // bar width; where the 80% segment starts
  const bb = el('div', null, twWrap, null, { top: V(430, 760) + 'px' }); bb.id = 'bigbar';
  const bars = el('div', 'bars', bb);
  const s20 = el('div', 'seg s20', bars), s80 = el('div', 'seg s80', bars);
  const L20 = el('div', 'lab', bb, `<div class="p">20%</div><div class="w">施工</div>`, { left: '0px' });
  const L80 = el('div', 'lab', bb, `<div class="p" style="color:#c2a189">80%</div><div class="w">留给你的工厂</div>`, { left: B20 + 'px' });
  const sub20 = el('div', 'sub', bb, '拍板 · 验收 · 付款<br>这些，还得你来。', { left: '0px' });
  const its = el('div', 'items', bb, null, { left: V(B20, 250) + 'px' });
  const itemEls = ['BOI 审批', '工作证 · 签证', '设备清关', '招工培训', '客户验厂', '订单交期', '投产'].map((x) => el('span', null, its, x));
  const twBack = el('div', 'center-stack back', twWrap, V('剩下 <span class="g">80%</span> 的额度，和足够的时间，<br>都还给你。', '剩下 <span class="g">80%</span> 的额度，<br>和足够的时间，<br>都还给你。'), { top: V(660, 900) + 'px' });
  split(twBack);
  function updTwist(lt, t) {
    F.hudTheme = 'dark'; F.hudLow = false;
    // the meter flies to centre stage
    const m = E.io3(P(lt, 0.0, 0.9));
    const [hx, hy] = V([1662, 97], [826, 245]), [tx, ty] = V([960, 330], [540, 640]); // meter centre → stage spot
    F.hudXform = { x: lerp(0, tx - hx, m), y: lerp(0, ty - hy, m), s: lerp(1, 2.3, m) };
    F.hudOpacity = 1 - E.smooth(P(lt, 8.0, 8.4));
    twSmall.style.opacity = E.smooth(P(lt, 0.6, 1.0)) * (1 - E.smooth(P(lt, 4.1, 4.5)));
    reveal(twBig, lt, TL.TW.why - TL.S.twist[0], { stagger: 0.06, dur: 0.6, blur: 10 });
    twBig.style.opacity = 1 - E.smooth(P(lt, 4.1, 4.5));
    const ho = TL.TW.honest - TL.S.twist[0];
    reveal(twMid, lt, ho, { stagger: 0.05, dur: 0.5, blur: 6 });
    reveal(twQuote, lt, ho + 0.55, { stagger: 0.055, dur: 0.55, blur: 8 });
    reveal(twNote, lt, ho + 2.0, { stagger: 0.08, dur: 0.5, blur: 6 });
    const hideHonest = 1 - E.smooth(P(lt, 7.75, 8.15));
    [twMid, twQuote, twNote].forEach((e) => (e.style.opacity = hideHonest));
    // 20 / 80
    const sp = TL.TW.split - TL.S.twist[0];
    show(bb, lt > sp - 0.1);
    const w20 = (BBW - 8) * 0.2, w80 = (BBW - 8) * 0.8;
    s20.style.width = w20 * E.io3(P(lt, sp, sp + 0.5)) + 'px';
    s80.style.width = w80 * E.io3(P(lt, sp + 0.3, sp + 1.0)) + 'px';
    slideIn(L20, lt, sp + 0.35, { dy: 16 }); slideIn(L80, lt, sp + 0.85, { dy: 16 });
    slideIn(sub20, lt, sp + 0.8, { dy: 12 });
    itemEls.forEach((e, i) => slideIn(e, lt, sp + 1.3 + i * 0.17, { dy: 12, dur: 0.35 }));
    const bk = TL.TW.back - TL.S.twist[0];
    const up = E.io3(P(lt, bk - 0.2, bk + 0.5));
    bb.style.transform = `translateY(${-190 * up}px)`;
    reveal(twBack, lt, bk + 0.2, { stagger: 0.05, dur: 0.5, blur: 8 });
    twWrap.style.opacity = 1 - E.smooth(P(lt, 14.45, 14.95));
  }

  // ================================================================ END 115–130
  const end = scene('end', TL.S.end[0], TL.S.end[1], updEnd);
  const slogan = el('div', 'layer', end);
  const es1 = split(el('div', 'center-stack s1', slogan, '在泰国，', { top: V(330, 720) + 'px' }));
  const es2 = split(el('div', 'center-stack s2', slogan, `找<span class="g">中国人自己的</span>${V('', '<br>')}施工队。`, { top: V(432, 820) + 'px' }));
  const card = el('div', 'layer', end);
  const logo = el('img', 'logo', card, null, { top: V(352, 640) + 'px', marginLeft: V(-280, -260) + 'px' }); logo.src = A('logo-transparent.png');
  const names = el('div', 'center-stack names', card, `顺泰建筑工程有限公司 ${V('&nbsp;·&nbsp;', '<br>')} CHUN THAI CONSTRUCTION ENGINEERING CO., LTD.<br><span class="th">บริษัท ชุนไท่ คอนสตรัคชั่น เอ็นจิเนียริ่ง จำกัด</span>`, { top: V(548, 830) + 'px' });
  const contact = el('div', 'center-stack contact', card, `
    <div><div class="k">电话 · TEL</div><div class="v">062 401 3588<small>（李）</small></div></div>
    <div><div class="k">微信 · WECHAT</div><div class="v">ligon888888</div></div>
    <div><div class="k">LINE</div><div class="v">612989001</div></div>`, { top: V(690, 990) + 'px' });
  const addr = el('div', 'center-stack addr', card, '泰国罗勇府 Pluak Daeng 县 Mabyangporn 镇 998/103 Moo 4', { top: V(818, 1280) + 'px' });
  const foot = el('div', 'center-stack foot', card, `DBD 注册号 0215569009025 ${V('&nbsp;·&nbsp;', '<br>')} 片中项目规模与金额以合同及结算文件为准`, { top: V(1012, 1350) + 'px' });
  function updEnd(lt, t) {
    F.hudOpacity = 0;
    reveal(es1, lt, 0.3, { stagger: 0.08, dur: 0.7, blur: 10 });
    reveal(es2, lt, 0.95, { stagger: 0.07, dur: 0.75, blur: 12 });
    const lg = TL.END.logo - TL.S.end[0];
    const up = E.io3(P(lt, lg - 0.35, lg + 0.55));
    css(slogan, { transform: `translateY(${V(-200, -380) * up}px) scale(${lerp(1, 0.62, up)})`, transformOrigin: `50% ${V(300, 720)}px` });
    slideIn(logo, lt, lg + 0.2, { dy: 18, dur: 0.8 });
    names.style.opacity = E.smooth(P(lt, lg + 0.7, lg + 1.2));
    slideIn(contact, lt, lg + 1.1, { dy: 16 });
    addr.style.opacity = E.smooth(P(lt, lg + 1.5, lg + 1.9));
    foot.style.opacity = E.smooth(P(lt, lg + 1.8, lg + 2.3));
    F.fade = E.smooth(P(t, TL.END.fade, TL.DURATION - 0.05));
  }

  // ================================================================ HUD
  const hud = el('div', 'dark', stage); hud.id = 'hud';
  hud.innerHTML = `<div class="plus"></div><div class="row"><span class="lab">老板精力额度</span><span class="val">100<small>%</small></span></div><div class="bar">${'<i><b></b></i>'.repeat(20)}</div><div class="en"><span>BOSS BANDWIDTH</span><span class="warn">额度告急</span></div>`;
  const hudVal = hud.querySelector('.val'), hudSegs = [...hud.querySelectorAll('.bar b')], hudWarn = hud.querySelector('.warn'), hudPlus = hud.querySelector('.plus');
  function updHud(t) {
    const v = TL.meterAt(t);
    hudVal.innerHTML = `${Math.round(v)}<small>%</small>`;
    hudSegs.forEach((b, k) => { const f = clamp((v - k * 5) / 5); b.style.transform = `scaleX(${f})`; });
    hud.className = F.hudTheme + (F.hudLow ? ' low' : '');
    const blink = F.hudBlink ? (Math.floor(t * 4) % 2 ? 0.25 : 1) : 1;
    hud.style.opacity = F.hudOpacity * (F.hudBlink ? (0.75 + 0.25 * blink) : 1);
    hudWarn.style.opacity = F.hudBlink ? blink : 0;
    const x = F.hudXform; hud.style.transformOrigin = '50% 50%';
    hud.style.transform = x ? `translate(${x.x}px, ${x.y}px) scale(${x.s})` : 'none';
    // "+15%" floats up when a chapter is answered
    if (F.hudPlus) { const p = P(t, F.hudPlus.t0, F.hudPlus.t0 + 1.4); hudPlus.textContent = `+${F.hudPlus.v}%`; css(hudPlus, { opacity: p > 0 && p < 1 ? Math.sin(p * Math.PI) : 0, transform: `translate(-150px, ${-10 - p * 26}px)` }); }
    else hudPlus.style.opacity = 0;
  }

  // ================================================================ overlays
  const vig = el('div', 'layer', stage); vig.id = 'vignette';
  const grain = el('div', 'layer', stage); grain.id = 'grain';
  grain.style.backgroundImage = `url(${noiseURL(420, 3)})`;
  const fade = el('div', 'layer', stage); fade.id = 'fade';

  // ================================================================ frame
  function renderFrame(t) {
    Object.assign(F, { hudTheme: 'dark', hudOpacity: 1, hudLow: false, hudBlink: false, hudXform: null, fade: 0, hudPlus: null });
    for (const s of scenes) {
      const on = t >= s.t0 && t < s.t1;
      s.el.style.display = on ? 'block' : 'none';
      if (on) s.update(t - s.t0, t);
    }
    // black between the cold-open cut and the title
    if (t >= TL.OPEN_BLACKOUT && t < TL.S.title[0]) F.fade = 1;
    updHud(t);
    const r = rng(Math.floor(t * TL.FPS / 2) * 7 + 1); // grain on twos: film texture at half the bitrate
    grain.style.backgroundPosition = `${Math.floor(r() * 420)}px ${Math.floor(r() * 420)}px`;
    fade.style.opacity = F.fade;
  }

  // ================================================================ boot
  window.renderFrame = renderFrame;
  window.filmReady = (async () => {
    const fams = ['500 20px NSerif', '700 20px NSerif', '900 20px NSerif', '400 20px NSans', '500 20px NSans', '700 20px NSans', '400 20px Playfair', '700 20px Playfair', '500 20px DMSans', '500 20px NThai', '600 20px JBMono'];
    await Promise.all(fams.map((f) => document.fonts.load(f, '顺泰ABCabc0123ชุนไท่')));
    await document.fonts.ready;
    await Promise.all([...document.images].map((im) => (im.complete ? (im.decode ? im.decode().catch(() => {}) : 0) : new Promise((r) => { im.onload = im.onerror = r; }))));
    // layout that depends on font metrics (measure with every scene laid out)
    scenes.forEach((s) => (s.el.style.display = 'block'));
    stage.querySelectorAll('.sheet').forEach((e) => show(e, true));
    strikeI.style.width = (m1.querySelector('.strike').offsetWidth + 12) + 'px';
    CH.forEach((c) => {
      // measure the answer at rest (no transforms) and park the stamp after it
      if (!VERT) { const w = c._ans.scrollWidth; css(c._stamp, { left: Math.min(1560, 160 + w + 70) + 'px', top: '868px' }); return; }
      // portrait: after the last character, on the answer's last line
      // (on a second line it sits a little lower, so it never touches a longer first line)
      const last = c._ans._chars[c._ans._chars.length - 1];
      const ax = c._ans.offsetLeft, ay = c._ans.offsetTop;
      css(c._stamp, { left: Math.min(W - 72 - 250, ax + last.offsetLeft + last.offsetWidth + 56) + 'px', top: ay + last.offsetTop + (last.offsetTop > 10 ? 8 : -18) + 'px' });
    });
    scenes.forEach((s) => (s.el.style.display = 'none'));
    renderFrame(0);
    return true;
  })();
})();
