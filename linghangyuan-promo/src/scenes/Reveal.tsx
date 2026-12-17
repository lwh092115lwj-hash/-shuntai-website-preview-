import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Compass, Pill} from '../components/common';
import {EASE_IN, EASE_IN_OUT, lerp, sp} from '../lib/anim';
import {B} from '../lib/timing';
import {C, MONO, SANS} from '../lib/theme';

const TAGS = ['IP 孵化', '短视频', '创始人 IP', 'Vlog · 探店'];

export const Reveal: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = B(8);

	const title = sp(f, fps, 0, {damping: 11, stiffness: 160});
	const rgb = lerp(f, [0, 12], [18, 0]);
	const sub = sp(f, fps, 6, {damping: 15});
	const line = lerp(f, [8, 22], [0, 1]);
	const exit = lerp(f, [dur - 9, dur], [0, 1], EASE_IN);

	return (
		<AbsoluteFill style={{background: C.navy, overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translateY(${exit * -1920}px)`, filter: `blur(${exit * 18}px)`}}>
				{/* Hangzhou, blue hour */}
				<Img
					src={staticFile('photos/hangzhou.jpg')}
					style={{
						position: 'absolute',
						height: '100%',
						left: '50%',
						top: 0,
						transform: `translateX(-50%) scale(${lerp(f, [0, dur], [1.28, 1.08], EASE_IN_OUT)})`,
						filter: 'brightness(0.55) saturate(1.2) contrast(1.05)',
					}}
				/>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,10,24,0.35) 0%, rgba(5,10,24,0.55) 40%, rgba(5,10,24,0.96) 82%)'}} />
				<AbsoluteFill
					style={{
						backgroundImage: 'linear-gradient(rgba(70,224,255,0.09) 2px, transparent 2px), linear-gradient(90deg, rgba(70,224,255,0.09) 2px, transparent 2px)',
						backgroundSize: '90px 90px',
						backgroundPosition: `0 ${f * 1.5}px`,
					}}
				/>

				<Compass
					size={900}
					progress={lerp(f, [0, 26], [0, 1])}
					rotate={lerp(f, [0, dur], [-30, 25], (t) => t)}
					opacity={0.5}
					style={{position: 'absolute', left: 90, top: 360}}
				/>

				<div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<div
						style={{
							fontFamily: SANS,
							fontWeight: 900,
							fontSize: 260,
							letterSpacing: 16,
							color: C.white,
							lineHeight: 1.1,
							transform: `scale(${1.5 - 0.5 * title})`,
							opacity: Math.min(1, title * 1.5),
							textShadow: `${rgb}px 0 0 rgba(255,45,85,0.85), ${-rgb}px 0 0 rgba(0,229,255,0.85), 0 20px 60px rgba(0,0,0,0.6)`,
						}}
					>
						领杭员
					</div>
					<div style={{fontFamily: SANS, fontWeight: 500, fontSize: 78, letterSpacing: 42, marginLeft: 42, color: '#D6E6FF', opacity: sub, transform: `translateY(${(1 - sub) * 50}px)`}}>
						文化传媒
					</div>
					<div style={{width: 640 * line, height: 4, background: `linear-gradient(90deg, transparent, ${C.cyan}, transparent)`, marginTop: 40}} />
					<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 24, width: 860, marginTop: 50}}>
						{TAGS.map((t, i) => {
							const s = sp(f, fps, B(2 + i * 0.75), {damping: 10, stiffness: 220});
							return (
								<Pill key={t} style={{transform: `scale(${s})`, opacity: Math.min(1, s * 2), fontSize: 46}}>
									{t}
								</Pill>
							);
						})}
					</div>
				</div>

				<div
					style={{
						position: 'absolute',
						left: 80,
						right: 80,
						top: 1460,
						display: 'flex',
						justifyContent: 'space-between',
						fontFamily: MONO,
						fontWeight: 600,
						fontSize: 30,
						color: C.cyan,
						letterSpacing: 3,
						opacity: lerp(f, [B(5), B(5) + 10], [0, 1]),
					}}
				>
					<span>SINCE 2021</span>
					<span>HANGZHOU · N30°12′ E120°13′</span>
				</div>
			</AbsoluteFill>
			{/* flash on the downbeat */}
			<AbsoluteFill style={{background: 'white', opacity: lerp(f, [0, 8], [0.9, 0])}} />
		</AbsoluteFill>
	);
};
