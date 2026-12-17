import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {EASE_IN_OUT, EASE_OUT, lerp} from '../lib/anim';
import {MONO, SANS, SERIF} from '../lib/theme';
import {Callout, Dim, Draw, K, Paper, Reveal, SheetLabel, SheetWipe, Svg} from './kit';
import {Bt} from './timing';

/* ------------------------------------------------------------------ */
/* Sheet 0 — cover: AutoCAD-style command line + "this is a drawing"   */
/* ------------------------------------------------------------------ */

const CMD = [
	{at: 4, cmd: 'NEW', reply: '已新建图纸 · 李文俊.dwg'},
	{at: Bt(6), cmd: 'RECTANG', reply: '指定第一个角点 ▸ 指定另一个角点'},
	{at: Bt(11), cmd: 'PLOT', reply: '▸ 正在出图 ……'},
];

const typed = (s: string, f: number, at: number, cps = 0.9) => Array.from(s).slice(0, Math.max(0, Math.floor((f - at) * cps))).join('');

const CommandLine: React.FC = () => {
	const f = useCurrentFrame();
	const lines: {t: string; c: string}[] = [];
	for (const c of CMD) {
		if (f < c.at) continue;
		lines.push({t: `命令: ${typed(c.cmd, f, c.at, 0.7)}`, c: K.ink});
		if (f > c.at + 12) lines.push({t: typed(c.reply, f, c.at + 12, 1.4), c: K.gray});
	}
	const shown = lines.slice(-3);
	const caret = Math.floor(f / 8) % 2 === 0;
	return (
		<div style={{position: 'absolute', left: 90, right: 90, top: 1500, height: 170, border: `2px solid ${K.ink}`, background: 'rgba(255,255,255,0.55)', padding: '16px 22px', fontFamily: MONO, fontSize: 28, lineHeight: '44px', opacity: lerp(f, [0, 8], [0, 1])}}>
			{shown.map((l, i) => (
				<div key={i} style={{color: l.c, whiteSpace: 'nowrap', fontFamily: `${MONO}`}}>
					{l.t}
					{i === shown.length - 1 && caret ? <span style={{color: K.blue}}>▍</span> : null}
				</div>
			))}
		</div>
	);
};

const Crosshair: React.FC = () => {
	const f = useCurrentFrame();
	const x = lerp(f, [0, Bt(6), Bt(7), Bt(10), Bt(12)], [620, 600, 96, 984, 860], EASE_IN_OUT);
	const y = lerp(f, [0, Bt(6), Bt(7), Bt(10), Bt(12)], [1180, 1120, 672, 1012, 1360], EASE_IN_OUT);
	const o = lerp(f, [2, 10, Bt(12), Bt(13)], [0, 1, 1, 0]);
	return (
		<Svg>
			<g opacity={o}>
				<line x1={x} y1={0} x2={x} y2={1920} stroke={K.blue} strokeWidth={1} opacity={0.5} />
				<line x1={0} y1={y} x2={1080} y2={y} stroke={K.blue} strokeWidth={1} opacity={0.5} />
				<rect x={x - 11} y={y - 11} width={22} height={22} fill="none" stroke={K.blue} strokeWidth={2} />
			</g>
		</Svg>
	);
};

export const SheetCover: React.FC = () => {
	const f = useCurrentFrame();
	const rect = lerp(f, [Bt(7), Bt(10)], [0, 1], EASE_IN_OUT);
	const x0 = 96;
	const y0 = 672;
	const x1 = 96 + (984 - 96) * rect;
	const y1 = 672 + (1012 - 672) * rect;
	const grips = f > Bt(10) + 2;
	const zoom = lerp(f, [Bt(12), Bt(16)], [1, 1.04], (t) => t);
	return (
		<AbsoluteFill>
			<Paper grid={lerp(f, [0, Bt(3)], [0, 1])} />
			<AbsoluteFill style={{transform: `scale(${zoom})`}}>
				<div style={{position: 'absolute', left: 90, top: 300, fontFamily: MONO, fontSize: 26, color: K.gray, letterSpacing: 6, opacity: lerp(f, [Bt(1), Bt(2)], [0, 1])}}>
					DWG · LWJ-2005 · REV.A
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
					<Reveal at={Bt(1)} dur={18}>
						<div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 96, color: K.ink, letterSpacing: 4}}>这不是一份简历，</div>
					</Reveal>
					<Reveal at={Bt(4)} dur={18}>
						<div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 96, color: K.ink, letterSpacing: 4}}>
							是一张<span style={{color: K.blue}}>图纸</span>。
						</div>
					</Reveal>
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 1090, textAlign: 'center', opacity: lerp(f, [Bt(11), Bt(11) + 12], [0, 1]), transform: `translateY(${lerp(f, [Bt(11), Bt(11) + 12], [16, 0])}px)`}}>
					<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 40, color: K.ink, letterSpacing: 12}}>李文俊 · 自我介绍</div>
					<div style={{fontFamily: MONO, fontSize: 22, color: K.gray, letterSpacing: 8, marginTop: 10}}>SELF-INTRODUCTION · 2026</div>
				</div>
				<Svg>
					{rect > 0 ? <rect x={Math.min(x0, x1)} y={Math.min(y0, y1)} width={Math.abs(x1 - x0)} height={Math.abs(y1 - y0)} fill="rgba(31,63,216,0.05)" stroke={K.blue} strokeWidth={2.5} strokeDasharray="14 8" /> : null}
					{grips
						? [
								[x0, y0],
								[984, y0],
								[x0, 1012],
								[984, 1012],
								[540, y0],
								[540, 1012],
							].map(([gx, gy], i) => <rect key={i} x={gx - 9} y={gy - 9} width={18} height={18} fill={K.blue} />)
						: null}
				</Svg>
			</AbsoluteFill>
			<Crosshair />
			<CommandLine />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Sheet 1 — front view: portrait, dimensions, callouts, spec table     */
/* ------------------------------------------------------------------ */

const PX = 280;
const PY = 230;
const PW = 520;
const PH = PW / (995 / 1280);

const SPEC = [
	{k: '型号', en: 'MODEL', v: 'LWJ-2005 · 2005.09 出厂'},
	{k: '产地', en: 'ORIGIN', v: '江西水利职业学院 · 水利工程（专科）'},
	{k: '状态', en: 'STATUS', v: '2026 届毕业 · 已出厂 ✓'},
	{k: '配置', en: 'SPEC', v: '剪映 · SolidWorks · AutoCAD · Office · 驾驶证'},
];

export const SheetFront: React.FC = () => {
	const f = useCurrentFrame();
	const scan = lerp(f, [4, Bt(3)], [0, 1], EASE_IN_OUT);
	const name = Bt(4);
	return (
		<SheetWipe>
			<Paper />
			<SheetLabel n="02" title="主视图" en="FRONT VIEW" />

			{/* portrait, plotted top → bottom; multiply melts the white backdrop into the paper */}
			<div style={{position: 'absolute', left: PX, top: PY, width: PW, height: PH, clipPath: `inset(0 0 ${(1 - scan) * 100}% 0)`, mixBlendMode: 'multiply'}}>
				<Img src={staticFile('intro/portrait.jpg')} style={{width: '100%', height: '100%', filter: 'saturate(0.9) contrast(1.04)'}} />
			</div>
			{scan > 0 && scan < 1 ? <div style={{position: 'absolute', left: PX - 30, width: PW + 60, top: PY + PH * scan - 2, height: 4, background: K.blue, boxShadow: `0 0 18px ${K.blue}`}} /> : null}

			<Dim x1={PX - 50} y1={PY} x2={PX - 50} y2={PY + PH} label="H · 21 岁" at={Bt(2)} offset={0} />
			<Dim x1={PX} y1={PY + PH + 40} x2={PX + PW} y2={PY + PH + 40} label="W · 水利 × 影像" at={Bt(3)} />
			<Callout from={[640, 392]} elbow={[780, 300]} to={[1000, 300]} label="发量：充足 ✓" at={Bt(5)} align="right" />
			<Callout from={[585, 470]} elbow={[790, 560]} to={[1000, 560]} label="对焦：准确 ✓" at={Bt(6)} align="right" />

			{/* name */}
			<div style={{position: 'absolute', left: 90, top: 1010, display: 'flex', alignItems: 'baseline', gap: 26}}>
				<Reveal at={name} dur={16}>
					<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 132, color: K.ink, letterSpacing: 18, lineHeight: 1.1}}>李文俊</div>
				</Reveal>
				<Reveal at={name + 8} dur={14}>
					<div style={{fontFamily: MONO, fontWeight: 600, fontSize: 30, color: K.gray, letterSpacing: 6}}>LI WENJUN</div>
				</Reveal>
			</div>

			{/* spec table */}
			<Svg>
				<Draw d="M 90 1210 L 990 1210" at={Bt(7)} dur={12} width={3} />
				{SPEC.map((_, i) => (
					<Draw key={i} d={`M 90 ${1320 + i * 110} L 990 ${1320 + i * 110}`} at={Bt(8 + i)} dur={10} width={1.2} />
				))}
				<Draw d="M 290 1210 L 290 1650" at={Bt(7) + 4} dur={18} width={1.2} />
			</Svg>
			{SPEC.map((r, i) => {
				const at = Bt(8 + i);
				const p = lerp(f, [at, at + 12], [0, 1], EASE_OUT);
				return (
					<div key={r.k} style={{position: 'absolute', left: 90, width: 900, top: 1210 + i * 110, height: 110, display: 'flex', alignItems: 'center', opacity: p, transform: `translateX(${(1 - p) * 24}px)`}}>
						<div style={{width: 200, flexShrink: 0, paddingLeft: 6}}>
							<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 32, color: K.ink}}>{r.k}</div>
							<div style={{fontFamily: MONO, fontSize: 18, color: K.gray, letterSpacing: 3}}>{r.en}</div>
						</div>
						<div style={{paddingLeft: 26, fontFamily: SANS, fontWeight: 500, fontSize: r.v.length > 30 ? 29 : 34, color: K.ink, whiteSpace: 'nowrap'}}>{r.v}</div>
					</div>
				);
			})}
		</SheetWipe>
	);
};
