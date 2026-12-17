import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {EASE_IN_OUT, EASE_OUT, lerp} from '../lib/anim';
import {MONO, SANS} from '../lib/theme';
import {WIPE} from './timing';

export const K = {
	paper: '#F2EFE8',
	ink: '#15171C',
	blue: '#1F3FD8',
	orange: '#FF5A1F',
	gray: '#8A8F99',
	line: 'rgba(21,23,28,0.85)',
	faint: 'rgba(21,23,28,0.12)',
};

/** Drafting paper: texture + fine and major grid. */
export const Paper: React.FC<{grid?: number}> = ({grid = 1}) => (
	<AbsoluteFill>
		<Img src={staticFile('intro/paper.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
		<AbsoluteFill
			style={{
				opacity: grid,
				backgroundImage: [
					'linear-gradient(rgba(31,63,216,0.10) 1.5px, transparent 1.5px)',
					'linear-gradient(90deg, rgba(31,63,216,0.10) 1.5px, transparent 1.5px)',
					'linear-gradient(rgba(31,63,216,0.045) 1px, transparent 1px)',
					'linear-gradient(90deg, rgba(31,63,216,0.045) 1px, transparent 1px)',
				].join(','),
				backgroundSize: '120px 120px, 120px 120px, 24px 24px, 24px 24px',
				backgroundPosition: '0 0, 0 0, 0 0, 0 0',
			}}
		/>
	</AbsoluteFill>
);

/** Text revealed by a left-to-right mask, with a slight rise. */
export const Reveal: React.FC<{
	at: number;
	dur?: number;
	children: React.ReactNode;
	style?: React.CSSProperties;
	dir?: 'x' | 'y';
}> = ({at, dur = 14, children, style, dir = 'x'}) => {
	const f = useCurrentFrame();
	const p = lerp(f, [at, at + dur], [0, 100], EASE_OUT);
	return (
		<div
			style={{
				clipPath: dir === 'x' ? `inset(-20% ${100 - p}% -20% 0)` : `inset(0 0 ${100 - p}% 0)`,
				transform: `translateY(${(1 - p / 100) * 18}px)`,
				...style,
			}}
		>
			{children}
		</div>
	);
};

/** A path that draws itself between frames [at, at + dur]. */
export const Draw: React.FC<{
	d: string;
	at: number;
	dur?: number;
	stroke?: string;
	width?: number;
	cap?: 'round' | 'butt' | 'square';
	fill?: string;
	opacity?: number;
}> = ({d, at, dur = 14, stroke = K.ink, width = 2.5, cap = 'round', fill = 'none', opacity = 1}) => {
	const f = useCurrentFrame();
	const p = lerp(f, [at, at + dur], [0, 1], EASE_IN_OUT);
	if (p <= 0) return null;
	const e = evolvePath(p, d);
	return (
		<g opacity={opacity}>
			<path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap={cap} strokeDasharray={e.strokeDasharray} strokeDashoffset={e.strokeDashoffset} />
			{fill !== 'none' ? <path d={d} fill={fill} opacity={p} stroke="none" /> : null}
		</g>
	);
};

export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>
		{children}
	</svg>
);

/** Engineering dimension line with arrowheads, extension ticks and a label. */
export const Dim: React.FC<{
	x1: number;
	y1: number;
	x2: number;
	y2: number;
	label: string;
	at: number;
	color?: string;
	offset?: number;
}> = ({x1, y1, x2, y2, label, at, color = K.blue, offset = 0}) => {
	const f = useCurrentFrame();
	const p = lerp(f, [at, at + 16], [0, 1], EASE_IN_OUT);
	const lp = lerp(f, [at + 10, at + 20], [0, 1]);
	const vertical = Math.abs(x2 - x1) < Math.abs(y2 - y1);
	const mx = (x1 + x2) / 2;
	const my = (y1 + y2) / 2;
	// grow from the middle outwards
	const ax = mx + (x1 - mx) * p;
	const ay = my + (y1 - my) * p;
	const bx = mx + (x2 - mx) * p;
	const by = my + (y2 - my) * p;
	const ah = 14;
	const arrow = (x: number, y: number, dirx: number, diry: number) =>
		`M ${x} ${y} L ${x - dirx * ah - diry * 6} ${y - diry * ah - dirx * 6} M ${x} ${y} L ${x - dirx * ah + diry * 6} ${y - diry * ah + dirx * 6}`;
	const dx = Math.sign(x2 - x1);
	const dy = Math.sign(y2 - y1);
	return (
		<>
			<Svg>
				<g stroke={color} strokeWidth={2.2} fill="none" opacity={p > 0 ? 1 : 0}>
					<line x1={ax} y1={ay} x2={bx} y2={by} />
					<path d={arrow(bx, by, dx, dy)} opacity={p > 0.95 ? 1 : 0} />
					<path d={arrow(ax, ay, -dx, -dy)} opacity={p > 0.95 ? 1 : 0} />
					{vertical ? (
						<>
							<line x1={x1 - 18} y1={y1} x2={x1 + 18} y2={y1} opacity={p} />
							<line x1={x2 - 18} y1={y2} x2={x2 + 18} y2={y2} opacity={p} />
						</>
					) : (
						<>
							<line x1={x1} y1={y1 - 18} x2={x1} y2={y1 + 18} opacity={p} />
							<line x1={x2} y1={y2 - 18} x2={x2} y2={y2 + 18} opacity={p} />
						</>
					)}
				</g>
			</Svg>
			<div
				style={{
					position: 'absolute',
					left: mx + (vertical ? offset : 0),
					top: my + (vertical ? 0 : offset),
					transform: `translate(-50%, -50%) ${vertical ? 'rotate(-90deg)' : ''}`,
					background: K.paper,
					padding: '2px 12px',
					fontFamily: MONO,
					fontWeight: 700,
					fontSize: 26,
					color,
					whiteSpace: 'nowrap',
					opacity: lp,
				}}
			>
				{label}
			</div>
		</>
	);
};

/** Annotation: dot on the subject, leader line, label. */
export const Callout: React.FC<{
	from: [number, number];
	elbow: [number, number];
	to: [number, number];
	label: string;
	at: number;
	align?: 'left' | 'right';
	color?: string;
}> = ({from, elbow, to, label, at, align = 'left', color = K.orange}) => {
	const f = useCurrentFrame();
	const dot = lerp(f, [at, at + 6], [0, 1], EASE_OUT);
	const lp = lerp(f, [at + 10, at + 20], [0, 100], EASE_OUT);
	const d = `M ${from[0]} ${from[1]} L ${elbow[0]} ${elbow[1]} L ${to[0]} ${to[1]}`;
	return (
		<>
			<Svg>
				<circle cx={from[0]} cy={from[1]} r={9 * dot} fill={color} />
				<circle cx={from[0]} cy={from[1]} r={9 + 14 * dot} fill="none" stroke={color} strokeWidth={2} opacity={dot * 0.5} />
				<Draw d={d} at={at + 3} dur={10} stroke={color} width={2.5} />
			</Svg>
			<div
				style={{
					position: 'absolute',
					top: to[1] - 52,
					...(align === 'left' ? {left: to[0]} : {right: 1080 - to[0]}),
					fontFamily: SANS,
					fontWeight: 700,
					fontSize: 34,
					color: K.ink,
					whiteSpace: 'nowrap',
					clipPath: align === 'left' ? `inset(0 ${100 - lp}% 0 0)` : `inset(0 0 0 ${100 - lp}%)`,
				}}
			>
				{label}
			</div>
		</>
	);
};

/** Small mono label like "02 · 性能参数 SPECS" at the top of each sheet. */
export const SheetLabel: React.FC<{n: string; title: string; en: string}> = ({n, title, en}) => {
	const f = useCurrentFrame();
	const p = lerp(f, [WIPE - 2, WIPE + 12], [0, 100], EASE_OUT);
	return (
		<div style={{position: 'absolute', left: 90, top: 120, display: 'flex', alignItems: 'baseline', gap: 18, clipPath: `inset(0 ${100 - p}% 0 0)`}}>
			<span style={{fontFamily: MONO, fontWeight: 800, fontSize: 30, color: '#fff', background: K.blue, padding: '2px 12px'}}>{n}</span>
			<span style={{fontFamily: SANS, fontWeight: 900, fontSize: 40, color: K.ink}}>{title}</span>
			<span style={{fontFamily: MONO, fontWeight: 600, fontSize: 26, color: K.gray, letterSpacing: 4}}>{en}</span>
		</div>
	);
};

/** Plotter-style sheet change: the new sheet is revealed top→bottom behind a scan line. */
export const SheetWipe: React.FC<{children: React.ReactNode; enter?: boolean}> = ({children, enter = true}) => {
	const f = useCurrentFrame();
	const p = enter ? lerp(f, [0, WIPE], [0, 1], EASE_IN_OUT) : 1;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{clipPath: p < 1 ? `inset(0 0 ${(1 - p) * 100}% 0)` : undefined}}>{children}</AbsoluteFill>
			{p < 1 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: p * 1920 - 3, height: 6, background: K.blue, boxShadow: `0 0 24px ${K.blue}`}} />
			) : null}
		</AbsoluteFill>
	);
};
