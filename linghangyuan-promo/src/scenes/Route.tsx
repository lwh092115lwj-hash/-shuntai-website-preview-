import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {evolvePath, getLength, getPointAtLength, getTangentAtLength} from '@remotion/paths';
import {CharsIn} from '../components/common';
import {EASE_IN, EASE_IN_OUT, lerp, sp} from '../lib/anim';
import {B} from '../lib/timing';
import {C, MONO, SANS} from '../lib/theme';

const HQ = {x: 170, y: 1650};
const STOPS = [
	{x: 300, y: 640, n: '01', place: '青海 · 龙羊峡', brand: '龙羊峡三文鱼', tag: '生鲜', logo: 'logos/lyx.png', color: '#FF6A3D', side: 'right' as const},
	{x: 780, y: 1000, n: '02', place: '陕西 · 汉中', brand: '黄关黄酒', tag: '非遗酒水', logo: 'logos/hg.png', color: '#E9B65A', side: 'left' as const},
	{x: 300, y: 1360, n: '03', place: '浙江 · 杭州', brand: '香香食局', tag: '餐饮', logo: 'logos/xx.png', color: '#E53935', side: 'right' as const},
];
const SEGS = [
	`M ${HQ.x} ${HQ.y} C 70 1300 60 860 ${STOPS[0].x} ${STOPS[0].y}`,
	`M ${STOPS[0].x} ${STOPS[0].y} C 420 380 1000 520 ${STOPS[1].x} ${STOPS[1].y}`,
	`M ${STOPS[1].x} ${STOPS[1].y} C 860 1560 280 1700 ${STOPS[2].x} ${STOPS[2].y}`,
];
const SEG_T = [
	[4, B(2)],
	[B(2) + 3, B(4)],
	[B(4) + 3, B(6)],
];
const PLANE = 'M 30 0 L -8 -7 L -16 -30 L -26 -30 L -20 -7 L -32 -7 L -38 -16 L -45 -16 L -41 0 L -45 16 L -38 16 L -32 7 L -20 7 L -26 30 L -16 30 L -8 7 Z';

export const Route: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = B(8);

	// plane position: whichever segment is active
	let seg = 0;
	for (let i = 0; i < SEGS.length; i++) if (f >= SEG_T[i][0]) seg = i;
	const segP = lerp(f, SEG_T[seg], [0, 1], EASE_IN_OUT);
	const len = getLength(SEGS[seg]);
	const pt = getPointAtLength(SEGS[seg], segP * len) ?? {x: 0, y: 0};
	const tan = getTangentAtLength(SEGS[seg], Math.min(len - 0.01, segP * len)) ?? {x: 1, y: 0};
	const angle = (Math.atan2(tan.y, tan.x) * 180) / Math.PI;

	const zoom = lerp(f, [dur - 12, dur], [1, 6], EASE_IN);
	const zoomFade = lerp(f, [dur - 5, dur], [1, 0]);
	const enter = lerp(f, [0, 10], [0, 1]);

	return (
		<AbsoluteFill style={{background: 'radial-gradient(100% 60% at 50% 55%, #0C1C3D 0%, #050A18 75%)', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${STOPS[0].x}px ${STOPS[0].y}px`, opacity: zoomFade * enter}}>
				{/* radar */}
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
					{[180, 360, 540, 720, 900].map((r) => (
						<circle key={r} cx={540} cy={1040} r={r} fill="none" stroke={C.cyan} strokeOpacity={0.13} strokeWidth={2} />
					))}
					<line x1={540} y1={100} x2={540} y2={1900} stroke={C.cyan} strokeOpacity={0.1} strokeWidth={2} />
					<line x1={0} y1={1040} x2={1080} y2={1040} stroke={C.cyan} strokeOpacity={0.1} strokeWidth={2} />
				</svg>
				<div
					style={{
						position: 'absolute',
						left: 540 - 900,
						top: 1040 - 900,
						width: 1800,
						height: 1800,
						borderRadius: '50%',
						background: `conic-gradient(from ${f * 4}deg, rgba(70,224,255,0.16), rgba(70,224,255,0) 50deg, transparent 360deg)`,
						maskImage: 'radial-gradient(circle, black 0%, black 30%, transparent 62%)',
					}}
				/>

				{/* title */}
				<div style={{position: 'absolute', left: 80, top: 190}}>
					<CharsIn text="本次航线" start={2} stagger={3} style={{fontFamily: SANS, fontWeight: 900, fontSize: 120, color: C.white}} />
					<div style={{fontFamily: MONO, fontWeight: 600, fontSize: 32, color: C.cyan, letterSpacing: 6, marginTop: 6, opacity: lerp(f, [8, 18], [0, 1])}}>
						FLIGHT ROUTE · 3 STOPS
					</div>
				</div>

				{/* path */}
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
					{SEGS.map((d, i) => {
						const p = lerp(f, SEG_T[i], [0, 1], EASE_IN_OUT);
						const e = evolvePath(p, d);
						return (
							<g key={i}>
								<path d={d} fill="none" stroke={C.cyan} strokeOpacity={0.18} strokeWidth={4} strokeDasharray="4 16" strokeLinecap="round" />
								<path d={d} fill="none" stroke={C.cyan} strokeWidth={6} strokeLinecap="round" strokeDasharray={e.strokeDasharray} strokeDashoffset={e.strokeDashoffset} style={{filter: 'drop-shadow(0 0 10px rgba(70,224,255,0.9))'}} />
							</g>
						);
					})}
					<circle cx={HQ.x} cy={HQ.y} r={16} fill={C.orange} />
					<circle cx={HQ.x} cy={HQ.y} r={16 + ((f % 30) / 30) * 40} fill="none" stroke={C.orange} strokeWidth={3} opacity={1 - (f % 30) / 30} />
					{f < SEG_T[2][1] + 4 ? (
						<g transform={`translate(${pt.x} ${pt.y}) rotate(${angle}) scale(1.7)`}>
							<path d={PLANE} fill="white" style={{filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.9))'}} />
						</g>
					) : null}
				</svg>
				<div style={{position: 'absolute', left: HQ.x + 34, top: HQ.y - 20, fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.orange, letterSpacing: 2}}>
					起飞 · 领杭员 HQ
				</div>

				{/* waypoints */}
				{STOPS.map((s, i) => {
					const arrive = SEG_T[i][1] - 2;
					const k = sp(f, fps, arrive, {damping: 9, stiffness: 200});
					const lab = sp(f, fps, arrive + 3, {damping: 15});
					const pulse = ((f - arrive) % 34) / 34;
					return (
						<React.Fragment key={s.n}>
							<div
								style={{
									position: 'absolute',
									left: s.x - 70,
									top: s.y - 70,
									width: 140,
									height: 140,
									borderRadius: 999,
									boxShadow: `0 0 0 5px ${s.color}`,
									transform: `scale(${1 + pulse * 0.6})`,
									opacity: f > arrive ? (1 - pulse) * 0.8 : 0,
								}}
							/>
							<Img
								src={staticFile(s.logo)}
								style={{
									position: 'absolute',
									left: s.x - 70,
									top: s.y - 70,
									width: 140,
									height: 140,
									borderRadius: 999,
									boxShadow: `0 0 0 5px ${s.color}, 0 12px 40px rgba(0,0,0,0.6)`,
									transform: `scale(${k})`,
								}}
							/>
							<div
								style={{
									position: 'absolute',
									top: s.y - 66,
									...(s.side === 'right' ? {left: s.x + 100} : {right: 1080 - s.x + 100}),
									textAlign: s.side === 'right' ? 'left' : 'right',
									opacity: lab,
									transform: `translateX(${(1 - lab) * (s.side === 'right' ? -40 : 40)}px)`,
								}}
							>
								<div style={{fontFamily: MONO, fontWeight: 800, fontSize: 28, color: s.color, letterSpacing: 3}}>STOP {s.n}</div>
								<div style={{fontFamily: SANS, fontWeight: 900, fontSize: 50, color: C.white, lineHeight: 1.2}}>{s.place}</div>
								<div style={{fontFamily: SANS, fontWeight: 500, fontSize: 34, color: '#B9C8E6'}}>
									{s.brand} · {s.tag}
								</div>
							</div>
						</React.Fragment>
					);
				})}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
