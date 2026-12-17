import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharsIn, Odometer, StopHeader} from '../components/common';
import {EASE_IN, EASE_OUT, lerp, sp} from '../lib/anim';
import {B} from '../lib/timing';
import {BRUSH, MONO, NUM, SANS} from '../lib/theme';

const GOLD = '#E9B65A';
const PAPER = '#F3E4C6';
const SEAL = '#B3261E';
const CARDS = [
	{src: 'covers/hg_01.jpg', likes: 3213, x: 255, rot: -8},
	{src: 'covers/hg_02.jpg', likes: 3573, x: 540, rot: 2},
	{src: 'covers/hg_10.jpg', likes: 1073, x: 825, rot: 9},
];
const CW = 350;
const CH = CW / 0.766;
const CY = 1185;

export const Wine: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = B(12);

	const enter = lerp(f, [0, 9], [1, 0], EASE_OUT);
	const exitR = lerp(f, [dur - 10, dur], [0, 1], EASE_IN);
	const seal = sp(f, fps, B(2), {damping: 10, stiffness: 260});
	const countP = lerp(f, [B(2), B(3.5)], [0, 1], (t) => t);

	return (
		<AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 40%, #2A1C0E 0%, #120C06 75%)', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translateX(${enter * 1080}px) scale(${1 + exitR * 0.4})`, filter: `blur(${enter * 24 + exitR * 10}px)`, opacity: 1 - exitR}}>
				{/* gold dust */}
				{Array.from({length: 46}).map((_, i) => {
					const x = random(`gx${i}`) * 1080;
					const y = ((random(`gy${i}`) * 1920 - f * (0.6 + random(`gv${i}`) * 1.4)) % 1920 + 1920) % 1920;
					const r = 2 + random(`gr${i}`) * 4;
					return <div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: 99, background: GOLD, opacity: 0.2 + random(`go${i}`) * 0.5, boxShadow: `0 0 10px ${GOLD}`}} />;
				})}
				{/* ink wash */}
				<div style={{position: 'absolute', left: -200, top: 820, width: 1500, height: 700, background: 'radial-gradient(closest-side, rgba(0,0,0,0.55), transparent)'}} />

				<StopHeader stop="STOP 02" place="陕西 · 汉中" brand="黄关黄酒 · 非遗酒水" logo="logos/hg.png" color={GOLD} textColor={PAPER} />

				{/* brush title with wipe reveal */}
				<div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center'}}>
					{Array.from('创始人说').map((ch, i) => {
						const w = lerp(f, [4 + i * 4, 14 + i * 4], [0, 100]);
						return (
							<span key={i} style={{fontFamily: BRUSH, fontSize: 196, color: PAPER, lineHeight: 1.15, clipPath: `inset(0 ${100 - w}% 0 0)`, textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>
								{ch}
							</span>
						);
					})}
				</div>
				<div
					style={{
						position: 'absolute',
						left: 850,
						top: 280,
						width: 110,
						height: 110,
						borderRadius: 14,
						background: SEAL,
						color: PAPER,
						fontFamily: BRUSH,
						fontSize: 50,
						lineHeight: '50px',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						textAlign: 'center',
						padding: 6,
						transform: `rotate(12deg) scale(${2.2 - 1.2 * seal})`,
						opacity: Math.min(1, seal * 3),
						boxShadow: 'inset 0 0 0 5px rgba(243,228,198,0.6)',
					}}
				>
					黄关
				</div>

				{/* 111 episodes */}
				<div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 18, opacity: lerp(f, [B(2) - 2, B(2) + 4], [0, 1])}}>
					<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 52, color: PAPER, marginBottom: 34}}>合集</span>
					<Odometer target={111} progress={countP} digits={3} fontSize={170} fontFamily={NUM} color={GOLD} />
					<span style={{fontFamily: SANS, fontWeight: 900, fontSize: 80, color: GOLD, marginBottom: 22}}>期</span>
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 42, letterSpacing: 6, color: PAPER, opacity: 0.85 * lerp(f, [B(3), B(3) + 8], [0, 1])}}>
					一个人 · 一坛酒 · 一档栏目
				</div>

				{/* founder episodes dealt onto the table, one per beat */}
				{CARDS.map((c, i) => {
					const t = B(4 + i);
					const k = sp(f, fps, t, {damping: 14, stiffness: 150});
					const likeK = sp(f, fps, t + 6, {damping: 10});
					const likeVal = lerp(f, [t + 6, t + 20], [0, c.likes], EASE_OUT);
					return (
						<React.Fragment key={c.src}>
							<div
								style={{
									position: 'absolute',
									left: c.x - CW / 2,
									top: CY - CH / 2,
									width: CW,
									height: CH,
									borderRadius: 18,
									overflow: 'hidden',
									boxShadow: '0 40px 70px rgba(0,0,0,0.65), 0 0 0 3px rgba(233,182,90,0.55)',
									transform: `translateY(${(1 - k) * -1500}px) rotate(${c.rot + (1 - k) * 40}deg)`,
									zIndex: i === 1 ? 3 : 1,
								}}
							>
								<Img src={staticFile(c.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
							</div>
							<div
								style={{
									position: 'absolute',
									left: c.x - 100,
									top: CY - CH / 2 - 70,
									width: 200,
									display: 'flex',
									justifyContent: 'center',
									zIndex: 5,
									transform: `scale(${likeK}) rotate(${c.rot}deg)`,
								}}
							>
								<div style={{display: 'flex', alignItems: 'center', gap: 6, background: GOLD, color: '#24170A', borderRadius: 999, padding: '4px 18px', fontFamily: NUM, fontSize: 46, boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>
									<span style={{fontFamily: SANS, fontWeight: 900, fontSize: 34}}>赞</span>
									{Math.round(likeVal)}
								</div>
							</div>
						</React.Fragment>
					);
				})}

				{/* headline */}
				<div style={{position: 'absolute', left: 0, right: 0, top: 1500, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: f < B(7) ? 0 : 1}}>
						<CharsIn text="把创始人，拍成" start={B(7)} stagger={2} style={{fontFamily: SANS, fontWeight: 900, fontSize: 92, color: PAPER}} />
						<div
							style={{
								fontFamily: NUM,
								fontSize: 104,
								color: '#24170A',
								background: GOLD,
								borderRadius: 18,
								padding: '0 22px',
								lineHeight: 1.25,
								transform: `scale(${sp(f, fps, B(8), {damping: 8, stiffness: 240})}) rotate(-4deg)`,
							}}
						>
							IP
						</div>
					</div>
					<div style={{fontFamily: MONO, fontWeight: 600, fontSize: 34, letterSpacing: 6, color: GOLD, opacity: lerp(f, [B(9), B(9) + 8], [0, 1])}}>
						非遗老酒 · 讲出新故事
					</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
