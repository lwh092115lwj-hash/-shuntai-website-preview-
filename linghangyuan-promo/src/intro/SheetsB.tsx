import React from 'react';
import {useCurrentFrame} from 'remotion';
import {EASE_IN_OUT, EASE_OUT, LINEAR, lerp, pad2} from '../lib/anim';
import {MONO, NUM, SANS, SERIF} from '../lib/theme';
import {Draw, K, Paper, Reveal, SheetLabel, SheetWipe, Svg} from './kit';
import {Bt} from './timing';

const rectPath = (x: number, y: number, w: number, h: number) => `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`;

const Fade: React.FC<{at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties; rise?: number}> = ({at, dur = 12, children, style, rise = 20}) => {
	const f = useCurrentFrame();
	const p = lerp(f, [at, at + dur], [0, 1], EASE_OUT);
	return <div style={{opacity: p, transform: `translateY(${(1 - p) * rise}px)`, ...style}}>{children}</div>;
};

/* ------------------------------------------------------------------ */
/* Sheet 03 — specs                                                     */
/* ------------------------------------------------------------------ */

type Cell = {
	tag: string;
	pre?: string;
	from: number;
	to: number;
	suf: string;
	label: string;
	detail: string;
	viz: 'rank' | 'twice' | 'bar' | 'dots';
};

const CELLS: Cell[] = [
	{tag: 'A-1', pre: 'TOP', from: 100, to: 10, suf: '%', label: '专业排名', detail: '连续三学年', viz: 'rank'},
	{tag: 'A-2', from: 0, to: 2, suf: '次', label: '校级三等奖学金', detail: '2024 · 2025 学年', viz: 'twice'},
	{tag: 'B-1', pre: '¥', from: 0, to: 12, suf: '万', label: '争取到的项目预算', detail: '校级创新项目 · 负责人', viz: 'bar'},
	{tag: 'B-2', from: 0, to: 200, suf: '+', label: '名学生绩点数据', detail: 'Excel 清洗 · 核算 · 汇总', viz: 'dots'},
];

const CW = 440;
const CH = 620;
const cellPos = (i: number) => ({x: i % 2 === 0 ? 90 : 550, y: i < 2 ? 270 : 920});

const CellViz: React.FC<{viz: Cell['viz']; p: number}> = ({viz, p}) => {
	if (viz === 'rank') {
		return (
			<div style={{display: 'flex', gap: 8}}>
				{Array.from({length: 10}).map((_, i) => {
					const on = i === 0;
					const shown = p > i / 12;
					return <div key={i} style={{width: 30, height: 56, border: `2px solid ${on ? K.blue : K.faint}`, background: on && p > 0.6 ? K.blue : 'transparent', opacity: shown ? 1 : 0}} />;
				})}
			</div>
		);
	}
	if (viz === 'twice') {
		return (
			<div style={{display: 'flex', gap: 22}}>
				{['2024', '2025'].map((y, i) => {
					const s = lerp(p, [i * 0.35, i * 0.35 + 0.4], [0, 1], EASE_OUT);
					return (
						<div key={y} style={{width: 120, height: 64, border: `2px solid ${K.blue}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 26, color: K.blue, opacity: s, transform: `scale(${0.8 + 0.2 * s})`}}>
							{y}
						</div>
					);
				})}
			</div>
		);
	}
	if (viz === 'bar') {
		return (
			<div style={{width: 360}}>
				<div style={{height: 18, border: `2px solid ${K.ink}`, position: 'relative'}}>
					<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: K.blue}} />
				</div>
				<div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 18, color: K.gray, marginTop: 8}}>
					<span>0</span>
					<span>BUDGET</span>
					<span>12</span>
				</div>
			</div>
		);
	}
	// 200 dots, 20 × 10
	const n = Math.floor(p * 200);
	return (
		<div style={{display: 'grid', gridTemplateColumns: 'repeat(20, 12px)', gap: 3}}>
			{Array.from({length: 200}).map((_, i) => (
				<div key={i} style={{width: 12, height: 12, borderRadius: 6, background: i < n ? K.blue : K.faint}} />
			))}
		</div>
	);
};

export const SheetSpecs: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<SheetWipe>
			<Paper />
			<SheetLabel n="03" title="性能参数" en="SPECS" />
			<Svg>
				{CELLS.map((_, i) => {
					const {x, y} = cellPos(i);
					return <Draw key={i} d={rectPath(x, y, CW, CH)} at={Bt(1 + i * 3) - 6} dur={14} width={2} />;
				})}
			</Svg>
			{CELLS.map((c, i) => {
				const {x, y} = cellPos(i);
				const at = Bt(1 + i * 3);
				const k = lerp(f, [at, at + 26], [0, 1], EASE_OUT);
				const val = Math.round(c.from + (c.to - c.from) * k);
				const vp = lerp(f, [at + 6, at + 34], [0, 1], EASE_OUT);
				return (
					<div key={c.tag} style={{position: 'absolute', left: x, top: y, width: CW, height: CH, padding: '26px 30px', opacity: lerp(f, [at - 4, at + 4], [0, 1])}}>
						<div style={{fontFamily: MONO, fontSize: 20, color: K.gray, letterSpacing: 3}}>{c.tag}</div>
						<div style={{display: 'flex', alignItems: 'baseline', marginTop: 26, height: 200}}>
							{c.pre ? <span style={{fontFamily: NUM, fontSize: 64, color: K.blue, marginRight: 10}}>{c.pre}</span> : null}
							<span style={{fontFamily: NUM, fontSize: 190, color: K.blue, lineHeight: 1}}>{val}</span>
							<span style={{fontFamily: c.suf === '%' || c.suf === '+' ? NUM : SANS, fontWeight: 900, fontSize: c.suf === '%' || c.suf === '+' ? 96 : 60, color: K.blue, marginLeft: 8}}>{c.suf}</span>
						</div>
						<div style={{fontFamily: SANS, fontWeight: 800, fontSize: 40, color: K.ink, marginTop: 22}}>{c.label}</div>
						<div style={{fontFamily: SANS, fontWeight: 400, fontSize: 28, color: K.gray, marginTop: 8}}>{c.detail}</div>
						<div style={{position: 'absolute', left: 30, bottom: 40}}>
							<CellViz viz={c.viz} p={vp} />
						</div>
					</div>
				);
			})}
			<Fade at={Bt(13)} style={{position: 'absolute', left: 90, top: 1600, fontFamily: SANS, fontSize: 30, color: K.gray}}>
				注：以上参数均为实测，<span style={{color: K.ink, fontWeight: 700}}>非出厂宣传口径。</span>
			</Fade>
		</SheetWipe>
	);
};

/* ------------------------------------------------------------------ */
/* Sheet 04 — the silver medal + the 3D model he built                  */
/* ------------------------------------------------------------------ */

const MX = 540;
const MY = 560;
const MR = 200;

const Medal: React.FC = () => {
	const f = useCurrentFrame();
	const fill = lerp(f, [Bt(1.5), Bt(2.5)], [0, 1], EASE_OUT);
	const stamp = lerp(f, [Bt(3), Bt(3) + 8], [0, 1], EASE_OUT);
	const shine = lerp(f, [Bt(4), Bt(5.5)], [-1, 1.4], EASE_IN_OUT);
	const ribbon = lerp(f, [Bt(0.5), Bt(1.5)], [0, 1], EASE_OUT);
	const circle = (r: number) => `M ${MX} ${MY - r} A ${r} ${r} 0 1 1 ${MX - 0.01} ${MY - r}`;
	const ticks = Array.from({length: 60}).map((_, i) => {
		const a = (i / 60) * Math.PI * 2;
		const r1 = MR - 18;
		const r2 = MR - (i % 5 === 0 ? 34 : 26);
		return `M ${MX + Math.cos(a) * r1} ${MY + Math.sin(a) * r1} L ${MX + Math.cos(a) * r2} ${MY + Math.sin(a) * r2}`;
	});
	return (
		<>
			<Svg>
				<defs>
					<radialGradient id="silver" cx="38%" cy="32%" r="75%">
						<stop offset="0%" stopColor="#FFFFFF" />
						<stop offset="45%" stopColor="#D9DCE2" />
						<stop offset="100%" stopColor="#9BA1AC" />
					</radialGradient>
					<clipPath id="medalClip">
						<circle cx={MX} cy={MY} r={MR} />
					</clipPath>
				</defs>
				{/* ribbon */}
				<g opacity={ribbon} transform={`translate(0 ${(1 - ribbon) * -30})`}>
					<path d={`M ${MX - 150} 220 L ${MX - 60} 220 L ${MX + 10} ${MY - 150} L ${MX - 80} ${MY - 150} Z`} fill={K.blue} />
					<path d={`M ${MX + 150} 220 L ${MX + 60} 220 L ${MX - 10} ${MY - 150} L ${MX + 80} ${MY - 150} Z`} fill={K.orange} />
				</g>
				<circle cx={MX} cy={MY} r={MR} fill="url(#silver)" opacity={fill} />
				<g clipPath="url(#medalClip)" opacity={fill}>
					<rect x={MX - MR + shine * MR * 2 - 60} y={MY - MR - 40} width={70} height={MR * 2 + 80} fill="white" opacity={0.55} transform={`rotate(20 ${MX} ${MY})`} />
				</g>
				<Draw d={circle(MR)} at={Bt(0.25)} dur={18} width={3} />
				<Draw d={circle(MR - 44)} at={Bt(0.75)} dur={16} width={1.5} />
				<g opacity={fill} stroke={K.ink} strokeWidth={1.4}>
					{ticks.map((d, i) => (
						<path key={i} d={d} />
					))}
				</g>
			</Svg>
			<div
				style={{
					position: 'absolute',
					left: MX - 180,
					top: MY - 120,
					width: 360,
					height: 240,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'center',
					opacity: stamp,
					transform: `scale(${1.5 - 0.5 * stamp})`,
				}}
			>
				<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 150, color: K.ink, lineHeight: 1}}>银</div>
				<div style={{fontFamily: MONO, fontWeight: 700, fontSize: 22, color: K.ink, letterSpacing: 6, marginTop: 6}}>SILVER · 2025</div>
			</div>
		</>
	);
};

// Gravity-dam section, sketched and then extruded (SolidWorks: sketch → 拉伸凸台).
const G = 1650; // ground line
const DAM: [number, number][] = [
	[220, G],
	[220, 1380],
	[285, 1380],
	[490, G],
];
const poly = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ' Z';
const seg = (a: [number, number], b: [number, number]) => `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} L ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;

const Dam: React.FC = () => {
	const f = useCurrentFrame();
	const sketch = Bt(6);
	const ext = lerp(f, [Bt(8), Bt(9)], [0, 1], EASE_IN_OUT);
	const dx = 100 * ext;
	const dy = -70 * ext;
	const mv = (p: [number, number]): [number, number] => [p[0] + dx, p[1] + dy];
	const [p0, p1, p2, p3] = DAM;
	const back = DAM.map(mv) as [number, number][];
	const water = lerp(f, [Bt(9.5), Bt(10.5)], [0, 1], EASE_OUT);
	const ws = 1420; // water surface
	const ground = lerp(f, [sketch - 6, sketch + 10], [0, 1], EASE_OUT);
	const sk = lerp(f, [sketch, sketch + 18], [0, 1]);
	const solid = ext > 0;
	return (
		<Svg>
			<defs>
				<pattern id="hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
					<line x1={0} y1={0} x2={0} y2={14} stroke={K.blue} strokeWidth={1.6} />
				</pattern>
				<clipPath id="groundClip">
					<rect x={90} y={G} width={600 * ground} height={40} />
				</clipPath>
			</defs>
			{/* ground + earth ticks */}
			<line x1={90} y1={G} x2={90 + 600 * ground} y2={G} stroke={K.ink} strokeWidth={2.5} />
			<g clipPath="url(#groundClip)" stroke={K.ink} strokeWidth={1.2} opacity={0.5}>
				{Array.from({length: 30}).map((_, i) => (
					<line key={i} x1={96 + i * 20} y1={G + 4} x2={84 + i * 20} y2={G + 18} />
				))}
			</g>
			{/* water (upstream) */}
			<g opacity={water}>
				<rect x={92} y={ws} width={128} height={G - ws} fill="rgba(31,63,216,0.10)" />
				<line x1={92} y1={ws} x2={220} y2={ws} stroke={K.blue} strokeWidth={2} />
				<g stroke={K.blue} strokeWidth={2} fill="none">
					<path d={`M ${142} ${ws - 30} L ${170} ${ws - 30} L ${156} ${ws - 8} Z`} />
					<line x1={132} y1={ws + 12} x2={180} y2={ws + 12} />
					<line x1={142} y1={ws + 22} x2={170} y2={ws + 22} />
				</g>
			</g>
			{solid ? (
				<>
					{/* side faces of the extrusion, painted opaque so they hide what is behind */}
					<path d={poly([p2, p3, mv(p3), mv(p2)])} fill="#E4E6EF" stroke={K.ink} strokeWidth={2} />
					<path d={poly([p1, p2, mv(p2), mv(p1)])} fill="#CDD3EC" stroke={K.ink} strokeWidth={2} />
					{/* hidden edges, dashed */}
					<g stroke={K.ink} strokeWidth={1.4} strokeDasharray="8 6" opacity={0.45} fill="none">
						<path d={seg(back[0], back[1])} />
						<path d={seg(back[0], back[3])} />
						<path d={seg(p0, back[0])} />
					</g>
				</>
			) : null}
			{/* the section: sketch first (blue), then the solid's front face (hatched) */}
			<path d={poly(DAM)} fill="url(#hatch)" opacity={lerp(f, [sketch + 14, sketch + 24], [0, 0.55])} />
			<Draw d={poly(DAM)} at={sketch} dur={18} width={3} stroke={sk < 1 || !solid ? K.blue : K.ink} />
			{/* sketch dimensions */}
			<g opacity={lerp(f, [sketch + 16, sketch + 24, Bt(8), Bt(8) + 6], [0, 1, 1, 0])} fontFamily="JetBrainsMono" fontSize={18} fill={K.blue}>
				<text x={252} y={1366} textAnchor="middle">
					b
				</text>
				<text x={400} y={1500}>
					1 : 0.75
				</text>
				<text x={196} y={1520} textAnchor="end">
					H
				</text>
			</g>
			<g opacity={lerp(f, [Bt(8), Bt(8) + 6, Bt(10), Bt(10) + 8], [0, 1, 1, 0])}>
				<rect x={330} y={1268} width={230} height={36} fill={K.blue} />
				<text x={445} y={1293} textAnchor="middle" fontFamily="JetBrainsMono" fontWeight={700} fontSize={19} fill="#fff">
					拉伸凸台 · EXTRUDE
				</text>
			</g>
		</Svg>
	);
};

export const SheetMedal: React.FC = () => {
	return (
		<SheetWipe>
			<Paper />
			<SheetLabel n="04" title="实测报告" en="TEST REPORT" />
			<Medal />
			<div style={{position: 'absolute', left: 0, right: 0, top: 815, textAlign: 'center'}}>
				<Reveal at={Bt(4)} dur={16} style={{display: 'inline-block'}}>
					<div style={{fontFamily: SERIF, fontWeight: 800, fontSize: 64, color: K.ink, letterSpacing: 2}}>世界职业院校技能大赛</div>
				</Reveal>
				<Fade at={Bt(5)}>
					<div style={{fontFamily: SANS, fontWeight: 500, fontSize: 36, color: K.ink, marginTop: 14}}>总决赛争夺赛 · 国家级</div>
				</Fade>
				<Fade at={Bt(5.5)}>
					<div style={{fontFamily: SANS, fontWeight: 500, fontSize: 36, color: K.gray, marginTop: 8}}>
						高职组 · 水利赛道 <span style={{color: K.blue, fontWeight: 900, fontSize: 44, marginLeft: 12}}>银奖</span>
					</div>
				</Fade>
			</div>
			<Svg>
				<Draw d="M 90 1170 L 990 1170" at={Bt(6)} dur={12} width={1.2} />
			</Svg>
			<Fade at={Bt(6)} style={{position: 'absolute', left: 90, top: 1196, fontFamily: MONO, fontSize: 22, color: K.gray, letterSpacing: 3}}>
				DETAIL A · 我负责的部分
			</Fade>
			<Dam />
			<Fade at={Bt(9.5)} style={{position: 'absolute', left: 90, top: 1712, fontFamily: MONO, fontSize: 18, color: K.gray, letterSpacing: 2}}>
				示意 · NOT TO SCALE
			</Fade>
			<div style={{position: 'absolute', left: 640, top: 1330, width: 360}}>
				<Fade at={Bt(8)}>
					<div style={{fontFamily: MONO, fontSize: 20, color: K.gray, letterSpacing: 3}}>SCOPE</div>
					<div style={{fontFamily: SERIF, fontWeight: 800, fontSize: 52, color: K.ink, marginTop: 6}}>整套三维建模</div>
					<div style={{fontFamily: SANS, fontWeight: 500, fontSize: 30, color: K.blue, marginTop: 8}}>SolidWorks · 独立完成</div>
				</Fade>
				<Fade at={Bt(9)}>
					<div style={{height: 1.5, background: K.ink, opacity: 0.4, margin: '26px 0 22px'}} />
					<div style={{fontFamily: SANS, fontWeight: 500, fontSize: 30, color: K.ink}}>
						赛后带训新队员 <span style={{color: K.blue}}>✓</span>
					</div>
				</Fade>
			</div>
		</SheetWipe>
	);
};

/* ------------------------------------------------------------------ */
/* Sheet 05 — the museum film: viewer, timeline, steps                  */
/* ------------------------------------------------------------------ */

const VX = 90;
const VY = 400;
const VW = 900;
const VH = 506;

const ShotFacade: React.FC<{at: number}> = ({at}) => {
	const cx = VX + VW / 2;
	const base = VY + VH - 70;
	const cols = Array.from({length: 6}).map((_, i) => cx - 250 + i * 100);
	return (
		<Svg>
			<Draw d={`M ${cx - 320} ${base} L ${cx + 320} ${base} M ${cx - 300} ${base - 16} L ${cx + 300} ${base - 16}`} at={at} dur={10} width={2} stroke="#fff" />
			{cols.map((x, i) => (
				<Draw key={i} d={`M ${x - 12} ${base - 16} L ${x - 12} ${base - 250} M ${x + 12} ${base - 16} L ${x + 12} ${base - 250}`} at={at + 4 + i * 2} dur={10} width={2} stroke="#fff" />
			))}
			<Draw d={`M ${cx - 300} ${base - 250} L ${cx + 300} ${base - 250} L ${cx + 300} ${base - 270} L ${cx - 300} ${base - 270} Z`} at={at + 10} dur={10} width={2} stroke="#fff" />
			<Draw d={`M ${cx - 310} ${base - 270} L ${cx} ${base - 360} L ${cx + 310} ${base - 270}`} at={at + 14} dur={12} width={2} stroke="#fff" />
		</Svg>
	);
};

const ShotVase: React.FC<{at: number}> = ({at}) => {
	const cx = VX + VW / 2;
	const top = VY + 70;
	const d = `M ${cx - 40} ${top} L ${cx - 40} ${top + 50} C ${cx - 40} ${top + 90} ${cx - 150} ${top + 110} ${cx - 150} ${top + 220} C ${cx - 150} ${top + 320} ${cx - 70} ${top + 360} ${cx - 60} ${top + 370} L ${cx + 60} ${top + 370} C ${cx + 70} ${top + 360} ${cx + 150} ${top + 320} ${cx + 150} ${top + 220} C ${cx + 150} ${top + 110} ${cx + 40} ${top + 90} ${cx + 40} ${top + 50} L ${cx + 40} ${top}`;
	const band = `M ${cx - 140} ${top + 180} C ${cx - 70} ${top + 160} ${cx + 70} ${top + 160} ${cx + 140} ${top + 180} M ${cx - 145} ${top + 260} C ${cx - 70} ${top + 280} ${cx + 70} ${top + 280} ${cx + 145} ${top + 260}`;
	const wave = `M ${cx - 120} ${top + 220} q 20 -18 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0`;
	return (
		<Svg>
			<Draw d={d} at={at} dur={16} width={2.5} stroke="#fff" />
			<Draw d={band} at={at + 6} dur={12} width={1.5} stroke="#9FB2FF" />
			<Draw d={wave} at={at + 10} dur={12} width={2} stroke="#9FB2FF" />
		</Svg>
	);
};

const Viewer: React.FC = () => {
	const f = useCurrentFrame();
	const open = lerp(f, [Bt(1), Bt(1) + 12], [0, 1], EASE_OUT);
	const shot = f < Bt(4) ? 0 : f < Bt(6) ? 1 : 2;
	const tc = Math.max(0, f - Bt(1));
	const sec = Math.floor(tc / 30);
	return (
		<>
			<div style={{position: 'absolute', left: VX, top: VY, width: VW, height: VH, background: '#14161B', clipPath: `inset(${(1 - open) * 50}% 0 ${(1 - open) * 50}% 0)`}}>
				{/* safe-area corners */}
				{[
					[24, 24, '1px 0 0 1px'],
					[VW - 54, 24, '1px 1px 0 0'],
					[24, VH - 54, '0 0 1px 1px'],
					[VW - 54, VH - 54, '0 1px 1px 0'],
				].map(([x, y, b], i) => (
					<div key={i} style={{position: 'absolute', left: x as number, top: y as number, width: 30, height: 30, borderStyle: 'solid', borderColor: 'rgba(255,255,255,0.5)', borderWidth: (b as string).replace(/1px/g, '2px')}} />
				))}
				{shot === 2 ? (
					<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
						<Reveal at={Bt(6)} dur={14}>
							<div style={{fontFamily: SERIF, fontWeight: 800, fontSize: 76, color: '#fff', letterSpacing: 10}}>江西省博物馆</div>
						</Reveal>
						<Fade at={Bt(6.5)}>
							<div style={{fontFamily: MONO, fontSize: 22, color: '#9FB2FF', letterSpacing: 8, marginTop: 10}}>JIANGXI PROVINCIAL MUSEUM</div>
						</Fade>
					</div>
				) : null}
				<div style={{position: 'absolute', right: 24, top: 18, fontFamily: MONO, fontWeight: 600, fontSize: 20, color: 'rgba(255,255,255,0.75)'}}>
					00:00:{pad2(sec)}:{pad2(tc % 30)}
				</div>
				<div style={{position: 'absolute', left: 24, top: 18, fontFamily: MONO, fontSize: 18, color: 'rgba(255,255,255,0.55)'}}>SHOT {pad2(shot + 1)}</div>
			</div>
			{shot === 0 && open > 0.9 ? <ShotFacade at={Bt(1) + 8} /> : null}
			{shot === 1 ? <ShotVase at={Bt(4)} /> : null}
			<Fade at={Bt(1.5)} style={{position: 'absolute', left: VX, top: VY + VH + 10, fontFamily: MONO, fontSize: 18, color: K.gray, letterSpacing: 2}}>
				线稿示意 · 非原片画面
			</Fade>
		</>
	);
};

const TL = {x: 90, y: 1000, w: 900, track: 74};
const CLIPS = [
	{track: 0, s: 0.0, e: 0.3, label: '字幕', at: Bt(2.5)},
	{track: 0, s: 0.42, e: 0.8, label: '字幕', at: Bt(3)},
	{track: 1, s: 0, e: 0.22, label: '外景', at: Bt(2)},
	{track: 1, s: 0.22, e: 0.5, label: '文物', at: Bt(2.25)},
	{track: 1, s: 0.5, e: 0.74, label: '展厅', at: Bt(2.5)},
	{track: 1, s: 0.74, e: 1, label: '片尾', at: Bt(2.75)},
	{track: 2, s: 0, e: 1, label: '配乐', at: Bt(3.5)},
];

const Timeline: React.FC = () => {
	const f = useCurrentFrame();
	const lanes = ['V2', 'V1', 'A1'];
	const head = lerp(f, [Bt(4), Bt(11)], [0.05, 0.98], LINEAR);
	return (
		<>
			{lanes.map((l, i) => (
				<Fade key={l} at={Bt(1.5) + i * 3} rise={0} style={{position: 'absolute', left: TL.x, top: TL.y + i * (TL.track + 10), width: TL.w, height: TL.track, background: 'rgba(21,23,28,0.05)', borderLeft: `4px solid ${K.ink}`}}>
					<div style={{position: 'absolute', left: -2, top: 0, bottom: 0, width: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 20, color: K.gray}}>{l}</div>
				</Fade>
			))}
			{CLIPS.map((c, i) => {
				const p = lerp(f, [c.at, c.at + 8], [0, 1], EASE_OUT);
				const x0 = TL.x + 60 + c.s * (TL.w - 64);
				const w = (c.e - c.s) * (TL.w - 64) - 4;
				const isA = c.track === 2;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x0,
							top: TL.y + c.track * (TL.track + 10) + 8,
							width: w,
							height: TL.track - 16,
							background: isA ? 'rgba(255,90,31,0.14)' : c.track === 0 ? 'rgba(21,23,28,0.85)' : K.blue,
							border: isA ? `2px solid ${K.orange}` : undefined,
							opacity: p,
							transform: `translateX(${(1 - p) * 60}px)`,
							overflow: 'hidden',
							display: 'flex',
							alignItems: 'center',
							paddingLeft: 12,
							fontFamily: SANS,
							fontWeight: 700,
							fontSize: 22,
							color: isA ? K.orange : '#fff',
						}}
					>
						{isA ? (
							<svg width={w} height={TL.track - 16} style={{position: 'absolute', left: 0, top: 0}}>
								{Array.from({length: Math.floor(w / 6)}).map((_, k) => {
									const h = 6 + Math.abs(Math.sin(k * 0.55) * Math.cos(k * 0.17)) * 30;
									return <rect key={k} x={k * 6} y={(TL.track - 16) / 2 - h / 2} width={3} height={h} fill={K.orange} opacity={0.5} />;
								})}
							</svg>
						) : (
							c.label
						)}
					</div>
				);
			})}
			{f > Bt(4) ? (
				<div style={{position: 'absolute', left: TL.x + 60 + head * (TL.w - 64), top: TL.y - 24, width: 3, height: 3 * (TL.track + 10) + 30, background: K.orange}}>
					<div style={{position: 'absolute', left: -9, top: -6, width: 21, height: 16, background: K.orange, clipPath: 'polygon(0 0, 100% 0, 50% 100%)'}} />
				</div>
			) : null}
		</>
	);
};

const STEPS = ['素材整理', '文案撰写', '剪辑 · 剪映'];

export const SheetEdit: React.FC = () => {
	const f = useCurrentFrame();
	const stamp = lerp(f, [Bt(9), Bt(9) + 7], [0, 1], EASE_OUT);
	return (
		<SheetWipe>
			<Paper />
			<SheetLabel n="05" title="剪辑作品" en="EDIT" />
			<div style={{position: 'absolute', left: 90, top: 210}}>
				<Reveal at={Bt(0.5)} dur={16}>
					<div style={{fontFamily: SERIF, fontWeight: 800, fontSize: 68, color: K.ink}}>江西省博物馆宣传片</div>
				</Reveal>
				<Fade at={Bt(1)}>
					<div style={{fontFamily: SANS, fontWeight: 500, fontSize: 32, color: K.gray, marginTop: 8}}>独立制作 · 2024 · 课程作业</div>
				</Fade>
			</div>
			<Viewer />
			<Timeline />
			{/* process */}
			<div style={{position: 'absolute', left: 90, top: 1330, width: 900, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
				{STEPS.map((s, i) => {
					const on = lerp(f, [Bt(4 + i * 1.5), Bt(4 + i * 1.5) + 8], [0, 1], EASE_OUT);
					return (
						<React.Fragment key={s}>
							<div style={{padding: '14px 26px', border: `2px solid ${K.ink}`, background: on > 0.5 ? K.ink : 'transparent', color: on > 0.5 ? K.paper : K.ink, fontFamily: SANS, fontWeight: 700, fontSize: 32, opacity: 0.3 + 0.7 * on}}>
								<span style={{fontFamily: MONO, fontSize: 20, marginRight: 10, opacity: 0.7}}>{pad2(i + 1)}</span>
								{s}
							</div>
							{i < STEPS.length - 1 ? <div style={{flex: 1, height: 2, margin: '0 14px', background: K.ink, opacity: 0.3 + 0.7 * on}} /> : null}
						</React.Fragment>
					);
				})}
			</div>
			{/* result stamp */}
			<div
				style={{
					position: 'absolute',
					left: 270,
					top: 1480,
					width: 540,
					padding: '18px 0',
					border: `5px double ${K.orange}`,
					color: K.orange,
					textAlign: 'center',
					opacity: stamp,
					transform: `rotate(-4deg) scale(${1.5 - 0.5 * stamp})`,
				}}
			>
				<div style={{fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 6}}>RESULT · 课程作业评选</div>
				<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 84, lineHeight: 1.15}}>第 1 名</div>
			</div>
		</SheetWipe>
	);
};

/* ------------------------------------------------------------------ */
/* Sheet 06 — internship: checklist + spot-the-difference               */
/* ------------------------------------------------------------------ */

const TASKS = [
	{t: '编制报价清单、询价表', en: 'QUOTATION'},
	{t: '合同条款校对与归档', en: 'CONTRACT'},
	{t: '施工图纸审核，比对差异', en: 'DRAWING REVIEW'},
	{t: '独立设计公司宣传册', en: 'BROCHURE'},
];

const Plan: React.FC<{x: number; y: number; variant: 'A' | 'B'; at: number}> = ({x, y, variant, at}) => {
	const w = 400;
	const h = 290;
	const wallX = variant === 'A' ? 170 : 230;
	const outer = rectPath(x, y, w, h);
	const inner = `M ${x + wallX} ${y} L ${x + wallX} ${y + 120} M ${x + wallX} ${y + 190} L ${x + wallX} ${y + h} M ${x + wallX} ${y + 150} L ${x + w} ${y + 150}`;
	const door = `M ${x + wallX} ${y + 120} A 70 70 0 0 1 ${x + wallX + 70} ${y + 190}`;
	const win = `M ${x + 40} ${y + h} L ${x + 130} ${y + h} M ${x + 40} ${y + h - 8} L ${x + 130} ${y + h - 8}`;
	return (
		<>
			<Draw d={outer} at={at} dur={16} width={4} />
			<Draw d={inner} at={at + 8} dur={14} width={2.5} />
			<Draw d={door} at={at + 14} dur={8} width={1.5} opacity={0.6} />
			<Draw d={win} at={at + 14} dur={8} width={1.5} />
		</>
	);
};

export const SheetIntern: React.FC = () => {
	const f = useCurrentFrame();
	const found = lerp(f, [Bt(10), Bt(10) + 12], [0, 1], EASE_OUT);
	const ring = (cx: number, cy: number) => {
		const pts: string[] = [];
		for (let i = 0; i <= 48; i++) {
			const t = (i / 48) * Math.PI * 2 * 1.1 - 1.8;
			const wob = 1 + 0.05 * Math.sin(i * 0.8);
			pts.push(`${i ? 'L' : 'M'} ${cx + Math.cos(t) * 70 * wob} ${cy + Math.sin(t) * 100 * wob}`);
		}
		return pts.join(' ');
	};
	return (
		<SheetWipe>
			<Paper />
			<SheetLabel n="06" title="实习记录" en="FIELD LOG" />
			<div style={{position: 'absolute', left: 90, top: 210}}>
				<Reveal at={Bt(0.5)} dur={16}>
					<div style={{fontFamily: SERIF, fontWeight: 800, fontSize: 64, color: K.ink}}>顺泰建筑工程有限公司</div>
				</Reveal>
				<Fade at={Bt(1)}>
					<div style={{fontFamily: SANS, fontWeight: 500, fontSize: 32, color: K.gray, marginTop: 8}}>商务 / 资料实习生 · 2025</div>
				</Fade>
			</div>
			<Svg>
				{TASKS.map((_, i) => {
					const y = 430 + i * 150;
					const at = Bt(1.5 + i * 1.5);
					return (
						<React.Fragment key={i}>
							<Draw d={rectPath(90, y, 64, 64)} at={at} dur={8} width={3} />
							<Draw d={`M ${102} ${y + 34} L ${118} ${y + 50} L ${146} ${y + 12}`} at={at + Bt(0.75)} dur={6} width={6} stroke={K.blue} />
							<Draw d={`M 90 ${y + 110} L 990 ${y + 110}`} at={at + 2} dur={12} width={1} opacity={0.35} />
						</React.Fragment>
					);
				})}
			</Svg>
			{TASKS.map((t, i) => {
				const at = Bt(1.5 + i * 1.5);
				return (
					<Fade key={t.t} at={at + 2} rise={0} style={{position: 'absolute', left: 190, top: 430 + i * 150 - 6, transform: undefined}}>
						<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 44, color: K.ink, lineHeight: 1.2}}>{t.t}</div>
						<div style={{fontFamily: MONO, fontSize: 20, color: K.gray, letterSpacing: 4}}>{t.en}</div>
					</Fade>
				);
			})}
			{/* spot the difference */}
			<Fade at={Bt(7.5)} rise={0} style={{position: 'absolute', left: 90, top: 1060, fontFamily: MONO, fontSize: 22, color: K.gray, letterSpacing: 3}}>
				DETAIL B · 图纸比对
			</Fade>
			<Fade at={Bt(7.5)} rise={0} style={{position: 'absolute', left: 90, top: 1130, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: K.ink}}>
				A 版
			</Fade>
			<Fade at={Bt(7.5)} rise={0} style={{position: 'absolute', left: 590, top: 1130, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: K.ink}}>
				B 版
			</Fade>
			<Svg>
				<Plan x={90} y={1180} variant="A" at={Bt(7.5)} />
				<Plan x={590} y={1180} variant="B" at={Bt(7.5) + 4} />
				{found > 0 ? <Draw d={ring(590 + 230, 1180 + 150)} at={Bt(10)} dur={12} width={6} stroke={K.orange} /> : null}
			</Svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1520, textAlign: 'center', opacity: found, transform: `scale(${0.9 + 0.1 * found})`}}>
				<span style={{fontFamily: SERIF, fontWeight: 800, fontSize: 52, color: K.ink}}>
					专业级 <span style={{color: K.orange}}>“找不同”</span>
				</span>
				<div style={{fontFamily: SANS, fontSize: 28, color: K.gray, marginTop: 10}}>墙线偏移 60 mm —— 找到了 ✓</div>
			</div>
		</SheetWipe>
	);
};

/* ------------------------------------------------------------------ */
/* Sheet 07 — why editing: millimetres → frames                         */
/* ------------------------------------------------------------------ */

const Ruler: React.FC<{y: number; at: number; kind: 'mm' | 'frame'}> = ({y, at, kind}) => {
	const f = useCurrentFrame();
	const p = lerp(f, [at, at + 22], [0, 1], EASE_IN_OUT);
	const n = kind === 'mm' ? 100 : 60;
	const step = 900 / n;
	const ticks: React.ReactNode[] = [];
	for (let i = 0; i <= n; i++) {
		if (i / n > p) break;
		const x = 90 + i * step;
		const major = kind === 'mm' ? i % 10 === 0 : i % 30 === 0;
		const mid = kind === 'mm' ? i % 5 === 0 : i % 5 === 0;
		const h = major ? 44 : mid ? 26 : 14;
		ticks.push(<line key={i} x1={x} y1={y} x2={x} y2={y + h} stroke={kind === 'frame' && major ? K.blue : K.ink} strokeWidth={major ? 2.5 : 1.3} />);
		if (major || (kind === 'frame' && i % 10 === 0)) {
			const lab = kind === 'mm' ? String(i / 10) : `00:0${Math.floor(i / 30)}:${pad2(i % 30)}`;
			ticks.push(
				<text key={`t${i}`} x={x} y={y + 74} textAnchor={kind === 'frame' && i === 0 ? 'start' : kind === 'frame' && i === n ? 'end' : 'middle'} fontFamily="JetBrainsMono" fontWeight={700} fontSize={kind === 'mm' ? 22 : 18} fill={kind === 'frame' && major ? K.blue : K.ink}>
					{lab}
				</text>,
			);
		}
	}
	return (
		<Svg>
			<line x1={90} y1={y} x2={90 + 900 * p} y2={y} stroke={K.ink} strokeWidth={3} />
			{ticks}
			<text x={990} y={y - 16} textAnchor="end" fontFamily="JetBrainsMono" fontSize={20} fill={K.gray} opacity={p}>
				{kind === 'mm' ? 'cm' : 'f · 30fps'}
			</text>
		</Svg>
	);
};

export const SheetWhy: React.FC = () => {
	const f = useCurrentFrame();
	const head = lerp(f, [Bt(7), Bt(9)], [0, 37], EASE_IN_OUT);
	const hx = 90 + (head / 60) * 900;
	const cut = f > Bt(9);
	return (
		<SheetWipe>
			<Paper />
			<SheetLabel n="07" title="设计说明" en="NOTES" />
			<div style={{position: 'absolute', left: 90, top: 250}}>
				<Reveal at={Bt(0.5)} dur={16}>
					<div style={{fontFamily: SERIF, fontWeight: 800, fontSize: 84, color: K.ink, lineHeight: 1.3}}>学水利的，</div>
				</Reveal>
				<Reveal at={Bt(1.5)} dur={16}>
					<div style={{fontFamily: SERIF, fontWeight: 800, fontSize: 84, color: K.ink, lineHeight: 1.3}}>
						为什么来做<span style={{color: K.blue}}>剪辑</span>？
					</div>
				</Reveal>
			</div>
			<Ruler y={700} at={Bt(3)} kind="mm" />
			<Reveal at={Bt(4)} dur={14} style={{position: 'absolute', left: 90, top: 820}}>
				<div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 60, color: K.ink}}>
					图纸，精确到<span style={{color: K.blue}}>毫米</span>。
				</div>
			</Reveal>
			<Ruler y={1080} at={Bt(5.5)} kind="frame" />
			{f > Bt(7) ? (
				<Svg>
					<line x1={hx} y1={1040} x2={hx} y2={1140} stroke={K.orange} strokeWidth={3} />
					<path d={`M ${hx - 10} 1030 L ${hx + 10} 1030 L ${hx} 1044 Z`} fill={K.orange} />
					{cut ? (
						<text x={hx + 14} y={1036} fontFamily="JetBrainsMono" fontWeight={700} fontSize={20} fill={K.orange}>
							✂ CUT @ 37f
						</text>
					) : null}
				</Svg>
			) : null}
			<Reveal at={Bt(6.5)} dur={14} style={{position: 'absolute', left: 90, top: 1200}}>
				<div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 60, color: K.ink}}>
					剪辑，精确到<span style={{color: K.blue}}>帧</span>。
				</div>
			</Reveal>
			<Svg>
				<Draw d="M 90 1420 L 990 1420" at={Bt(8.5)} dur={12} width={1.2} opacity={0.5} />
			</Svg>
			<Fade at={Bt(9)} style={{position: 'absolute', left: 90, top: 1470}}>
				<div style={{fontFamily: SERIF, fontWeight: 800, fontSize: 64, color: K.ink, lineHeight: 1.35}}>
					同一种<span style={{color: K.orange}}>较真</span>，
				</div>
				<div style={{fontFamily: SERIF, fontWeight: 800, fontSize: 64, color: K.ink, lineHeight: 1.35}}>换了一把尺子。</div>
			</Fade>
		</SheetWipe>
	);
};

/* ------------------------------------------------------------------ */
/* Sheet 08 — title block / approval                                    */
/* ------------------------------------------------------------------ */

const TB = {x: 90, y: 330, w: 900, key: 170};
const ROWS = [
	{h: 150, k: '图名', v: 'name'},
	{h: 120, k: '应聘', v: '短视频剪辑'},
	{h: 120, k: '设计', v: 'split'},
	{h: 110, k: '电话', v: '195 3499 0915'},
	{h: 110, k: '邮箱', v: 'hlg_05@outlook.com'},
];

export const SheetEnd: React.FC<{name: string}> = ({name}) => {
	const f = useCurrentFrame();
	const tops = ROWS.reduce<number[]>((acc, r, i) => [...acc, (acc[i - 1] ?? TB.y) + (i ? ROWS[i - 1].h : 0)], []);
	const total = ROWS.reduce((a, r) => a + r.h, 0);
	const tick = lerp(f, [Bt(7), Bt(7) + 8], [0, 1], EASE_OUT);
	const lines = [
		rectPath(TB.x, TB.y, TB.w, total),
		`M ${TB.x + TB.key} ${TB.y} L ${TB.x + TB.key} ${TB.y + total}`,
		...tops.slice(1).map((y) => `M ${TB.x} ${y} L ${TB.x + TB.w} ${y}`),
		`M ${TB.x + 450} ${tops[2]} L ${TB.x + 450} ${tops[3]} M ${TB.x + 450 + TB.key} ${tops[2]} L ${TB.x + 450 + TB.key} ${tops[3]}`,
	];
	const cell = (k: string, v: React.ReactNode, x: number, y: number, h: number, w: number, at: number) => (
		<Fade key={k + x} at={at} rise={0} style={{position: 'absolute', left: x, top: y, height: h, width: w, display: 'flex', alignItems: 'center'}}>
			<div style={{width: TB.key, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 30, color: K.gray}}>{k}</div>
			<div style={{paddingLeft: 28, flex: 1}}>{v}</div>
		</Fade>
	);
	return (
		<SheetWipe>
			<Paper />
			<SheetLabel n="08" title="审核栏" en="APPROVAL" />
			<Fade at={Bt(0.5)} rise={0} style={{position: 'absolute', left: 90, top: 280, fontFamily: MONO, fontSize: 22, color: K.gray, letterSpacing: 3}}>
				TITLE BLOCK · 标题栏
			</Fade>
			<Svg>
				{lines.map((d, i) => (
					<Draw key={i} d={d} at={Bt(0.5) + i * 2} dur={14} width={i === 0 ? 3.5 : 1.5} />
				))}
			</Svg>
			{cell('图名', <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 60, color: K.ink}}>{name} · 自我介绍</span>, TB.x, tops[0], ROWS[0].h, TB.w, Bt(1.5))}
			{cell('应聘', <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 46, color: K.blue}}>短视频剪辑</span>, TB.x, tops[1], ROWS[1].h, TB.w, Bt(2))}
			{cell('设计', <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 40, color: K.ink}}>{name}</span>, TB.x, tops[2], ROWS[2].h, 450, Bt(2.5))}
			{cell(
				'审核',
				<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 40, color: K.ink}}>
					领杭员 <span style={{fontFamily: MONO, fontSize: 26, color: K.gray}}>（待签）</span>
				</span>,
				TB.x + 450,
				tops[2],
				ROWS[2].h,
				450,
				Bt(3),
			)}
			{cell('电话', <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 42, color: K.ink}}>195 3499 0915</span>, TB.x, tops[3], ROWS[3].h, TB.w, Bt(3.5))}
			{cell('邮箱', <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 40, color: K.ink}}>hlg_05@outlook.com</span>, TB.x, tops[4], ROWS[4].h, TB.w, Bt(4))}

			{/* the checkbox */}
			<Svg>
				<Draw d={rectPath(90, 1090, 96, 96)} at={Bt(5)} dur={10} width={4} />
				<Draw d="M 104 1138 L 132 1170 L 196 1076" at={Bt(7)} dur={7} width={11} stroke={K.orange} />
			</Svg>
			<Reveal at={Bt(5.25)} dur={14} style={{position: 'absolute', left: 220, top: 1072}}>
				<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 104, color: K.ink, lineHeight: 1.2}}>约个面试？</div>
			</Reveal>
			<div style={{position: 'absolute', left: 226, top: 1222, fontFamily: SANS, fontWeight: 500, fontSize: 32, color: K.orange, opacity: tick, transform: `translateX(${(1 - tick) * 16}px)`}}>
				（已经帮您勾好了）
			</div>
			<Fade at={Bt(8.5)} style={{position: 'absolute', left: 90, right: 90, top: 1400}}>
				<div style={{height: 1.5, background: K.ink, opacity: 0.35}} />
				<div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 46, color: K.ink, marginTop: 40}}>期待在领杭员，把每一帧都做对。</div>
				<div style={{fontFamily: MONO, fontSize: 22, color: K.gray, letterSpacing: 4, marginTop: 18}}>THANKS FOR WATCHING</div>
			</Fade>
			<div style={{position: 'absolute', left: 90, top: 1728, fontFamily: MONO, fontSize: 16, color: K.gray, opacity: lerp(f, [Bt(9), Bt(10)], [0, 0.9])}}>
				Music: “Des Musiques Différentes” — RudySeb · CC BY 2.0
			</div>
		</SheetWipe>
	);
};
