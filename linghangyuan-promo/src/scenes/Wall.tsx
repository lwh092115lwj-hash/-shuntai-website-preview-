import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharsIn} from '../components/common';
import {EASE_IN, EASE_OUT, lerp, sp} from '../lib/anim';
import {B} from '../lib/timing';
import {C, FUN, NUM, SANS} from '../lib/theme';

const ALL = [
	'lyx_10', 'hg_01', 'xx1_00', 'lyx_00', 'hg_02', 'xx2_21', 'lyx_11', 'hg_10', 'xx1_01', 'lyx_prod0',
	'hg_00', 'xx2_11', 'lyx_12', 'hg_11', 'xx2_20', 'lyx_02', 'hg_12', 'xx1_02', 'lyx_prod1', 'xx2_22',
	'xx2_00', 'xx2_02', 'xx2_10', 'xx2_12',
].map((n) => `covers/${n}.jpg`);

const COLS = 5;
const W = 250;
const H = W / 0.766;
const G = 24;

export const Wall: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = B(8);
	const enter = lerp(f, [0, 12], [0, 1], EASE_OUT);
	const exit = lerp(f, [dur - 8, dur], [0, 1], EASE_IN);
	const aOut = lerp(f, [B(4) - 4, B(4)], [1, 0]);

	return (
		<AbsoluteFill style={{background: '#04060D', overflow: 'hidden'}}>
			<AbsoluteFill style={{perspective: 1600, opacity: enter * (1 - exit)}}>
				<div
					style={{
						position: 'absolute',
						left: 540 - (COLS * W + (COLS - 1) * G) / 2,
						top: 960 - 1700,
						width: COLS * W + (COLS - 1) * G,
						height: 3400,
						transform: `rotateX(24deg) rotateZ(-12deg) scale(${1.35 - enter * 0.15 + exit * 0.3})`,
						display: 'flex',
						gap: G,
					}}
				>
					{Array.from({length: COLS}).map((_, c) => {
						const dir = c % 2 === 0 ? -1 : 1;
						const offset = (dir === -1 ? -200 : -1300) + dir * f * 4.2;
						return (
							<div key={c} style={{display: 'flex', flexDirection: 'column', gap: G, transform: `translateY(${offset}px)`}}>
								{Array.from({length: 11}).map((__, r) => {
									const src = ALL[(c * 7 + r * 3) % ALL.length];
									return (
										<div key={r} style={{width: W, height: H, borderRadius: 18, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.6)', flexShrink: 0}}>
											<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
										</div>
									);
								})}
							</div>
						);
					})}
				</div>
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(85% 38% at 50% 50%, rgba(4,6,13,0.96) 0%, rgba(4,6,13,0.82) 55%, rgba(4,6,13,0.35) 100%)', opacity: 1 - exit}} />

			{/* panel A — the tally */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 690, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: aOut}}>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 20}}>
					<span style={{fontFamily: NUM, fontSize: 230, color: C.cyan, lineHeight: 1, transform: `scale(${sp(f, fps, 2, {damping: 9})})`, display: 'inline-block'}}>3</span>
					<CharsIn text="站，3 个行业" start={6} stagger={2} style={{fontFamily: SANS, fontWeight: 900, fontSize: 110, color: C.white}} charStyle={(i) => (i === 2 ? {fontFamily: NUM, fontWeight: 400, color: C.cyan, fontSize: 124} : undefined)} />
				</div>
				<div style={{display: 'flex', gap: 22, marginTop: 20}}>
					{[
						{t: '生鲜', c: '#FF6A3D'},
						{t: '非遗酒', c: '#E9B65A'},
						{t: '餐饮', c: '#E53935'},
					].map((p, i) => {
						const s = sp(f, fps, B(1.5 + i * 0.5), {damping: 10, stiffness: 220});
						return (
							<div key={p.t} style={{fontFamily: SANS, fontWeight: 900, fontSize: 60, color: '#fff', background: p.c, padding: '8px 30px', borderRadius: 999, transform: `scale(${s})`}}>
								{p.t}
							</div>
						);
					})}
				</div>
				<div style={{fontFamily: SANS, fontWeight: 500, fontSize: 46, color: '#C9D6F0', marginTop: 34, opacity: lerp(f, [B(3), B(3) + 6], [0, 1])}}>
					换个赛道，照样出片
				</div>
			</div>

			{/* panel B — the aside */}
			{f >= B(4) - 2 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: 1 - exit}}>
					<div style={{fontFamily: FUN, fontSize: 60, color: C.yellow, transform: `rotate(-4deg) scale(${sp(f, fps, B(4), {damping: 9})})`}}>顺便一提——</div>
					<CharsIn text="三站凑齐了一桌菜" start={B(4.5)} stagger={2} style={{fontFamily: SANS, fontWeight: 900, fontSize: 96, color: C.white}} />
					<div style={{display: 'flex', gap: 34, marginTop: 16}}>
						{['🐟 鱼', '🍶 酒', '🌶️ 菜'].map((t, i) => {
							const s = sp(f, fps, B(5.5 + i * 0.5), {damping: 8, stiffness: 240});
							return (
								<div key={t} style={{fontFamily: SANS, fontWeight: 900, fontSize: 84, color: C.white, transform: `scale(${s}) rotate(${(1 - s) * 30}deg)`}}>
									{t}
								</div>
							);
						})}
					</div>
				</div>
			) : null}
		</AbsoluteFill>
	);
};
