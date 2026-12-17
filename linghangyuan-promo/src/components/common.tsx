import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {EASE_OUT, lerp, sp} from '../lib/anim';
import {C, MONO, SANS} from '../lib/theme';

/** Text that lands character by character (spring + blur). */
export const CharsIn: React.FC<{
	text: string;
	start: number;
	stagger?: number;
	style?: React.CSSProperties;
	/** per-character style override (e.g. colour a word) */
	charStyle?: (index: number) => React.CSSProperties | undefined;
	from?: 'up' | 'down' | 'zoom';
}> = ({text, start, stagger = 2, style, charStyle, from = 'up'}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const chars = Array.from(text);
	return (
		<div style={{display: 'flex', whiteSpace: 'pre', ...style}}>
			{chars.map((ch, i) => {
				const s = sp(f, fps, start + i * stagger, {damping: 13, stiffness: 190});
				const dy = from === 'up' ? 70 : from === 'down' ? -70 : 0;
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							opacity: Math.min(1, s * 1.4),
							transform: `translateY(${(1 - s) * dy}px) scale(${from === 'zoom' ? 1.8 - 0.8 * s : 1})`,
							filter: `blur(${Math.max(0, (1 - s) * 14)}px)`,
							...charStyle?.(i),
						}}
					>
						{ch}
					</span>
				);
			})}
		</div>
	);
};

export const Pill: React.FC<{
	children: React.ReactNode;
	style?: React.CSSProperties;
}> = ({children, style}) => (
	<div
		style={{
			display: 'inline-flex',
			alignItems: 'center',
			gap: 12,
			padding: '12px 26px',
			borderRadius: 999,
			fontFamily: SANS,
			fontWeight: 700,
			fontSize: 40,
			color: C.white,
			background: 'rgba(255,255,255,0.08)',
			border: `2px solid ${C.cyan}`,
			...style,
		}}
	>
		{children}
	</div>
);

/** "STOP 0X · place" header with client logo, used by the three case scenes. */
export const StopHeader: React.FC<{
	stop: string;
	place: string;
	brand: string;
	logo: string;
	color: string;
	textColor?: string;
	start?: number;
}> = ({stop, place, brand, logo, color, textColor = C.white, start = 2}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = sp(f, fps, start, {damping: 16});
	const s2 = sp(f, fps, start + 4, {damping: 16});
	return (
		<div
			style={{
				position: 'absolute',
				left: 80,
				right: 80,
				top: 150,
				display: 'flex',
				alignItems: 'center',
				gap: 26,
			}}
		>
			<Img
				src={staticFile(logo)}
				style={{
					width: 112,
					height: 112,
					borderRadius: 999,
					boxShadow: `0 0 0 4px ${color}, 0 10px 30px rgba(0,0,0,0.4)`,
					transform: `scale(${s}) rotate(${(1 - s) * -90}deg)`,
				}}
			/>
			<div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: 16,
						opacity: s2,
						transform: `translateX(${(1 - s2) * -40}px)`,
					}}
				>
					<span
						style={{
							fontFamily: MONO,
							fontWeight: 800,
							fontSize: 28,
							padding: '4px 14px',
							borderRadius: 8,
							background: color,
							color: '#111',
							letterSpacing: 2,
						}}
					>
						{stop}
					</span>
					<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 44, color: textColor}}>{place}</span>
				</div>
				<div
					style={{
						fontFamily: SANS,
						fontWeight: 400,
						fontSize: 32,
						color: textColor,
						opacity: 0.7 * s2,
						letterSpacing: 4,
					}}
				>
					{brand}
				</div>
			</div>
		</div>
	);
};

/**
 * Slot-machine counter: every digit spins down to its target with its own
 * easing and stagger (left digits settle first).
 */
export const Odometer: React.FC<{
	target: number;
	progress: number;
	digits: number;
	fontSize: number;
	fontFamily: string;
	color: string;
	lineHeight?: number;
	spins?: number;
}> = ({target, progress, digits, fontSize, fontFamily, color, lineHeight = 1.15, spins = 2}) => {
	const h = fontSize * lineHeight;
	const str = String(Math.round(target)).padStart(digits, '0');
	return (
		<div style={{display: 'flex', fontFamily, fontSize, color}}>
			{Array.from(str).map((ch, i) => {
				const d = Number(ch);
				// leftmost digit lands first, rightmost spins longest
				const local = Math.min(1, Math.max(0, (progress - i * 0.08) / (1 - (digits - 1) * 0.08)));
				const eased = 1 - Math.pow(1 - local, 3);
				const total = d + 10 * (spins + i);
				const pos = (eased * total) % 10;
				const speed = (1 - eased) * total;
				return (
					<div key={i} style={{height: h, overflow: 'hidden'}}>
						<div style={{transform: `translateY(${-pos * h}px)`, filter: `blur(${Math.min(6, speed * 0.25)}px)`}}>
							{Array.from({length: 11}).map((_, k) => (
								<div key={k} style={{height: h, lineHeight: `${h}px`, textAlign: 'center'}}>
									{k % 10}
								</div>
							))}
						</div>
					</div>
				);
			})}
		</div>
	);
};

/** Navigator's compass rose, drawn in with stroke animation. */
export const Compass: React.FC<{
	size: number;
	progress: number;
	rotate: number;
	color?: string;
	opacity?: number;
	style?: React.CSSProperties;
}> = ({size, progress, rotate, color = C.cyan, opacity = 1, style}) => {
	const ring = 'M 500 60 A 440 440 0 1 1 499.9 60';
	const ring2 = 'M 500 140 A 360 360 0 1 1 499.9 140';
	const e1 = evolvePath(progress, ring);
	const e2 = evolvePath(Math.max(0, progress * 1.2 - 0.2), ring2);
	const ticks = Array.from({length: 72});
	return (
		<svg viewBox="0 0 1000 1000" width={size} height={size} style={{opacity, ...style}}>
			<g style={{transformOrigin: '500px 500px', transform: `rotate(${rotate}deg)`}}>
				<path d={ring} fill="none" stroke={color} strokeWidth={4} strokeDasharray={e1.strokeDasharray} strokeDashoffset={e1.strokeDashoffset} />
				<path d={ring2} fill="none" stroke={color} strokeWidth={2} opacity={0.6} strokeDasharray={e2.strokeDasharray} strokeDashoffset={e2.strokeDashoffset} />
				{ticks.map((_, i) => {
					const a = (i / 72) * Math.PI * 2;
					const long = i % 6 === 0;
					const r1 = long ? 395 : 410;
					const show = i / 72 < progress;
					return (
						<line
							key={i}
							x1={500 + Math.sin(a) * r1}
							y1={500 - Math.cos(a) * r1}
							x2={500 + Math.sin(a) * 440}
							y2={500 - Math.cos(a) * 440}
							stroke={color}
							strokeWidth={long ? 5 : 2}
							opacity={show ? 0.9 : 0}
						/>
					);
				})}
				<g opacity={Math.max(0, progress * 2 - 1)}>
					<polygon points="500,150 540,460 500,500 460,460" fill={color} />
					<polygon points="500,850 540,540 500,500 460,540" fill={color} opacity={0.35} />
					<polygon points="150,500 460,460 500,500 460,540" fill={color} opacity={0.35} />
					<polygon points="850,500 540,460 500,500 540,540" fill={color} opacity={0.35} />
					<text x={500} y={125} textAnchor="middle" fill={color} fontFamily="JetBrainsMono" fontWeight={800} fontSize={54}>
						N
					</text>
				</g>
			</g>
		</svg>
	);
};

export const Cover: React.FC<{
	src: string;
	width: number;
	style?: React.CSSProperties;
	radius?: number;
}> = ({src, width, style, radius = 22}) => (
	<div
		style={{
			width,
			height: width / 0.766,
			borderRadius: radius,
			overflow: 'hidden',
			boxShadow: '0 30px 60px rgba(0,0,0,0.45), 0 0 0 2px rgba(255,255,255,0.12)',
			background: '#222',
			...style,
		}}
	>
		<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
	</div>
);

/** Moving dot-grid backdrop. */
export const DotGrid: React.FC<{color?: string; opacity?: number; speed?: number; size?: number}> = ({
	color = 'rgba(255,255,255,0.16)',
	opacity = 1,
	speed = 0.6,
	size = 44,
}) => {
	const f = useCurrentFrame();
	return (
		<div
			style={{
				position: 'absolute',
				inset: 0,
				opacity,
				backgroundImage: `radial-gradient(${color} 2.2px, transparent 2.6px)`,
				backgroundSize: `${size}px ${size}px`,
				backgroundPosition: `0px ${-f * speed}px`,
			}}
		/>
	);
};

/** Hand-drawn editor's circle (marker annotation). */
export const HandCircle: React.FC<{
	cx: number;
	cy: number;
	rx: number;
	ry: number;
	progress: number;
	color?: string;
	width?: number;
}> = ({cx, cy, rx, ry, progress, color = C.yellow, width = 8}) => {
	// slightly over-rotated ellipse, like a marker stroke
	const pts: string[] = [];
	const turns = 1.15;
	const n = 64;
	for (let i = 0; i <= n; i++) {
		const t = (i / n) * Math.PI * 2 * turns - Math.PI * 0.6;
		const wobble = 1 + 0.06 * Math.sin(i * 0.7) + (i / n) * 0.08;
		pts.push(`${i === 0 ? 'M' : 'L'} ${cx + Math.cos(t) * rx * wobble} ${cy + Math.sin(t) * ry * wobble}`);
	}
	const d = pts.join(' ');
	const e = evolvePath(lerp(progress, [0, 1], [0, 1], EASE_OUT), d);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<path
				d={d}
				fill="none"
				stroke={color}
				strokeWidth={width}
				strokeLinecap="round"
				strokeDasharray={e.strokeDasharray}
				strokeDashoffset={e.strokeDashoffset}
				style={{filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))'}}
			/>
		</svg>
	);
};
