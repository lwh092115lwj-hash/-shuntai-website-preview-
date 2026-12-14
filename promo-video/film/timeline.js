// 顺泰建筑宣传片「在泰国建厂，你最怕什么？」— shared timeline.
// Loaded by the film page (globalThis.TL) and by score.js (require) so every
// sound lands exactly on the frame that shows it.
(function () {
  const FPS = 30;
  const BPM = 96;              // one bar = 2.5 s; scene cuts sit on bar lines
  const BAR = 60 / BPM * 4;
  const DURATION = 130;

  // ---------- scene map (seconds) ----------
  const S = {
    open: [0, 15],         // 02:47 AM, the boss types his fears into a search box
    title: [15, 20],       // 在泰国建厂，你最怕什么？
    manifesto: [20, 25],   // 不说我们多专业 / 你怕什么，我们就拿出什么
    ch: [25, 40, 55, 70, 85], // five chapters, 15 s each
    twist: [100, 115],     // 为什么不是 100%？
    end: [115, 130],       // slogan + contacts
  };
  const CH_LEN = 15;
  const CH_EVIDENCE = 3.2; // local time when the paper (evidence) slides in
  const CH_ANSWER = 12.4;  // local time when the answer line lands
  const CH_STAMP = 12.95;  // local time when the 已回答 stamp slams

  // ---------- cold-open search queries ----------
  // ops: type / wait / del. Each query ends with an Enter.
  const QUERIES = [
    { ops: [['type', '泰国建厂 施工队 怎么找', 10], ['wait', 0.28], ['del', 3, 13], ['type', '靠谱吗', 8]] },
    { ops: [['type', '泰国 施工队 收了预付款 跑路', 11.5]] },
    { ops: [['type', '泰国工人 听不懂 图纸 怎么办', 12.5]] },
    { ops: [['type', '装修 水电 机电 分开包 出了事谁负责', 15]] },
    { ops: [['type', '厂房 变电站 机电 泰国 谁能干', 16]] },
    { ops: [['type', '人在国内 怎么管泰国工地', 17]] },
  ];
  const OPEN_START = 1.1, ENTER_HOLD = 0.32, GAP = 0.16;
  function buildQueries() {
    let t = OPEN_START;
    const out = [];
    for (const q of QUERIES) {
      const start = t;
      const keys = [];   // times of every key press (for click sounds)
      const frames = []; // [time, text] keyframes
      let text = '';
      frames.push([t, '']);
      for (const op of q.ops) {
        if (op[0] === 'type') {
          const chars = [...op[1]]; const dt = 1 / op[2];
          for (const c of chars) { t += dt; text += c; frames.push([t, text]); keys.push(t); }
        } else if (op[0] === 'wait') { t += op[1]; }
        else if (op[0] === 'del') {
          const dt = 1 / op[2];
          for (let i = 0; i < op[1]; i++) { t += dt; text = [...text].slice(0, -1).join(''); frames.push([t, text]); keys.push(t); }
        }
      }
      const enter = t + ENTER_HOLD;
      out.push({ start, frames, keys, enter, text });
      t = enter + GAP;
    }
    return out;
  }
  const Q = buildQueries();

  // the flurry of non-construction worries that finally empties the tank
  const FLURRY_START = Q[Q.length - 1].enter + 0.35;
  const FLURRY = [
    ['BOI 审批进度', 0.00, 0.17, 0.22], ['工作证 · 签证', 0.18, 0.80, 0.20],
    ['设备 海运 清关', 0.32, 0.10, 0.70], ['招工 · 培训', 0.44, 0.86, 0.66],
    ['客户来验厂', 0.58, 0.30, 0.86], ['订单交期', 0.70, 0.64, 0.12],
    ['投产日期', 0.80, 0.74, 0.88], ['汇率', 0.90, 0.40, 0.10],
  ].map(([text, dt, x, y]) => ({ text, t: FLURRY_START + dt * 1.6, x, y }));
  const OPEN_BLACKOUT = 14.35;

  // ---------- the boss's bandwidth meter ----------
  // [time, value]; linear ramps between keyframes (short ramps = drops / refills)
  const meterKeys = [[0, 100]];
  const dropTo = [89, 78, 67, 56, 45, 34];
  Q.forEach((q, i) => { meterKeys.push([q.enter, meterKeys[meterKeys.length - 1][1]]); meterKeys.push([q.enter + 0.35, dropTo[i]]); });
  FLURRY.forEach((f, i) => { const v = 34 - (i + 1) * 3.5; meterKeys.push([f.t, meterKeys[meterKeys.length - 1][1]]); meterKeys.push([f.t + 0.2, Math.round(v)]); });
  const CH_GAIN = [15, 15, 15, 15, 14]; // 6 → 80
  S.ch.forEach((c, i) => {
    const t = c + CH_ANSWER + 0.62;
    meterKeys.push([t, meterKeys[meterKeys.length - 1][1]]);
    meterKeys.push([t + 0.9, meterKeys[meterKeys.length - 1][1] + CH_GAIN[i]]);
  });
  function meterAt(t) {
    let v = meterKeys[0][1];
    for (let i = 1; i < meterKeys.length; i++) {
      const [t0, v0] = meterKeys[i - 1], [t1, v1] = meterKeys[i];
      if (t < t0) break;
      if (t >= t1) { v = v1; continue; }
      const p = (t - t0) / Math.max(1e-6, t1 - t0);
      const e = 1 - Math.pow(1 - p, 3);
      v = v0 + (v1 - v0) * e;
    }
    return v;
  }

  // ---------- chapter-specific beats ----------
  // C1: registration number typed digit by digit
  const REG_NO = '0215569009025';
  const C1_REG_TYPE = 4.55, C1_REG_CPS = 22;
  // C3: matrix check marks (row, col) appear here
  const MATRIX = [
    ['幸运科技汽车配件', '春武里 · 3,000m²', [1, 1, 1]],
    ['卓越新能源', '罗勇 · 12,000m²', [1, 1, 1]],
    ['瀚兴园区配套', '罗勇 · 26,000m²', [1, 1, 1]],
    ['加文 JIAWEN', '罗勇 · 2,000m²', [1, 1, 0]],
    ['建霖', '罗勇', [1, 1, 0]],
    ['秦淮数据中心 A 区', '泰国 · 6,000m²', [1, 1, 0]],
  ];
  const C3_ROW0 = 3.9, C3_ROW_DT = 0.42, C3_CHECK_DT = 0.13;
  function matrixChecks() {
    const out = [];
    MATRIX.forEach((r, i) => r[2].forEach((on, j) => { if (on) out.push({ i, j, t: C3_ROW0 + i * C3_ROW_DT + 0.32 + j * C3_CHECK_DT }); }));
    return out;
  }
  // C4: equipment prints landing
  const C4_PRINT0 = 3.55, C4_PRINT_DT = 0.68, C4_N = 7, C4_HERO = 8.75;
  // C5: photo wall tiles (accelerating), then render vs. reality
  const C5_WALL0 = 3.45, C5_N = 24;
  function wallTimes() {
    const out = []; let t = C5_WALL0, dt = 0.2;
    for (let i = 0; i < C5_N; i++) { out.push(t); t += dt; dt = Math.max(0.055, dt * 0.88); }
    return out;
  }
  const C5_COMPARE = 7.9;

  // ---------- twist + end ----------
  const TW = { why: 101.2, honest: 104.6, split: 108.2, back: 111.6 };
  const END = { slogan: 115.3, logo: 120.6, fade: 128.4 };

  const TL = {
    FPS, BPM, BAR, DURATION, S, CH_LEN, CH_EVIDENCE, CH_ANSWER, CH_STAMP, CH_GAIN, Q, FLURRY, FLURRY_START, OPEN_BLACKOUT,
    meterKeys, meterAt, REG_NO, C1_REG_TYPE, C1_REG_CPS, MATRIX, C3_ROW0, C3_ROW_DT, C3_CHECK_DT, matrixChecks,
    C4_PRINT0, C4_PRINT_DT, C4_N, C4_HERO, C5_WALL0, C5_N, wallTimes, C5_COMPARE, TW, END,
  };
  if (typeof module !== 'undefined') module.exports = TL; else globalThis.TL = TL;
})();
