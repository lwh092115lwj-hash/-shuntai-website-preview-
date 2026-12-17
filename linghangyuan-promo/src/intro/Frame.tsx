import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE_IN_OUT, lerp, pad2} from '../lib/anim';
import {MONO, SANS} from '../lib/theme';
import {K} from './kit';
import {Bar, SHEETS} from './timing';

/**
 * The drawing frame that every sheet sits in: border, zone markers and the
 * title strip (图名 / 图号 / 张次 / 比例). It draws itself in at the end of the hook.
 */
export const DrawingFrame: React.FC<{name: string}> = ({name}) => {
	const f = useCurrentFrame();
	const p = lerp(f, [Bar(3), Bar(3) + 24], [0, 1], EASE_IN_OUT);
	const strip = lerp(f, [Bar(3) + 14, Bar(3) + 30], [0, 1], EASE_IN_OUT);
	if (p <= 0) return null;
	const idx = Math.max(0, SHEETS.findIndex((s, i) => f >= Bar(s.bar) && (i === SHEETS.length - 1 || f < Bar(SHEETS[i + 1].bar))));
	const sheet = SHEETS[idx];
	const L = 36;
	const T = 36;
	const R = 1080 - 36;
	const Bm = 1884;
	const per = 2 * (R - L) + 2 * (Bm - T);
	const cells = [
		{k: '图名', v: `${name} · 自我介绍`, w: 400},
		{k: '图号', v: `LWJ-2005-${pad2(idx + 1)}`, w: 250},
		{k: '张次', v: `${pad2(idx + 1)} / ${pad2(SHEETS.length)}`, w: 160},
		{k: '比例', v: '1 : 1', w: 1},
	];
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				<rect x={L} y={T} width={R - L} height={Bm - T} fill="none" stroke={K.ink} strokeWidth={3} strokeDasharray={per} strokeDashoffset={per * (1 - p)} />
				<rect x={L + 14} y={T + 14} width={R - L - 28} height={Bm - T - 28} fill="none" stroke={K.ink} strokeWidth={1} opacity={0.5 * p} />
				{Array.from({length: 6}).map((_, i) => {
					const x = L + ((i + 0.5) * (R - L)) / 6;
					return (
						<g key={i} opacity={p}>
							<line x1={L + (i * (R - L)) / 6} y1={T} x2={L + (i * (R - L)) / 6} y2={T + 14} stroke={K.ink} strokeWidth={1} />
							<text x={x} y={T + 11} textAnchor="middle" fontFamily="JetBrainsMono" fontSize={11} fill={K.gray}>
								{i + 1}
							</text>
						</g>
					);
				})}
				{Array.from({length: 8}).map((_, i) => {
					const y = T + ((i + 0.5) * (Bm - T)) / 8;
					return (
						<g key={i} opacity={p}>
							<line x1={L} y1={T + (i * (Bm - T)) / 8} x2={L + 14} y2={T + (i * (Bm - T)) / 8} stroke={K.ink} strokeWidth={1} />
							<text x={L + 7} y={y + 4} textAnchor="middle" fontFamily="JetBrainsMono" fontSize={11} fill={K.gray}>
								{'ABCDEFGH'[i]}
							</text>
							<text x={R - 7} y={y + 4} textAnchor="middle" fontFamily="JetBrainsMono" fontSize={11} fill={K.gray}>
								{'ABCDEFGH'[i]}
							</text>
						</g>
					);
				})}
			</svg>
			{/* title strip */}
			<div
				style={{
					position: 'absolute',
					left: L + 14,
					right: 1080 - R + 14,
					top: 1790,
					height: 80,
					borderTop: `2px solid ${K.ink}`,
					display: 'flex',
					clipPath: `inset(0 ${(1 - strip) * 100}% 0 0)`,
					background: 'rgba(242,239,232,0.92)',
				}}
			>
				{cells.map((c, i) => (
					<div key={c.k} style={{flex: c.w === 1 ? 1 : undefined, width: c.w === 1 ? undefined : c.w, borderLeft: i ? `1px solid ${K.ink}` : undefined, padding: '8px 14px', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
						<div style={{fontFamily: MONO, fontSize: 16, color: K.gray, letterSpacing: 2}}>{c.k}</div>
						<div style={{fontFamily: c.k === '图名' ? SANS : MONO, fontWeight: 700, fontSize: 24, color: K.ink, whiteSpace: 'nowrap'}}>
							{c.k === '图名' ? (
								<>
									{c.v}
									<span style={{color: K.blue, marginLeft: 10, fontSize: 20}}>{sheet.title}</span>
								</>
							) : (
								c.v
							)}
						</div>
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};
