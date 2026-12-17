import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {StopHeader} from '../components/common';
import {EASE_IN, EASE_IN_OUT, EASE_OUT, lerp, sp} from '../lib/anim';
import {B} from '../lib/timing';
import {DISPLAY, FUN, SANS} from '../lib/theme';

const RED = '#E53935';
const CREAM = '#FFF1DF';
const TILES = [
	'covers/xx1_00.jpg', 'covers/xx1_01.jpg', 'covers/xx1_02.jpg', 'covers/xx2_00.jpg',
	'covers/xx2_02.jpg', 'covers/xx2_10.jpg', 'covers/xx2_21.jpg', 'covers/xx2_11.jpg',
	'covers/xx2_12.jpg', 'covers/xx2_20.jpg', 'covers/xx2_01.jpg', 'covers/xx2_22.jpg',
];
const ORDER = [5, 0, 10, 3, 7, 1, 8, 11, 2, 9, 4, 6]; // pop order (target tile last)
const TW = 225;
const TH = TW / 0.766;
const GAP = 14;
const GL = (1080 - (4 * TW + 3 * GAP)) / 2;
const GT = 520;
const TARGET = 6;
const tx = GL + (TARGET % 4) * (TW + GAP) + TW / 2;
const ty = GT + Math.floor(TARGET / 4) * (TH + GAP) + TH / 2;

export const Xiang: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = B(12);

	const reveal = lerp(f, [0, 12], [0, 150], EASE_OUT);
	const shrink = lerp(f, [B(2), B(2) + 12], [0, 1], EASE_IN_OUT);
	const focus = lerp(f, [B(8), B(8) + 14], [0, 1], EASE_IN_OUT);
	const exit = lerp(f, [dur - 10, dur], [0, 1], EASE_IN);
	const shake = f < B(2) ? Math.sin(f * 2.1) * 4 : 0;

	return (
		<AbsoluteFill style={{background: '#120403'}}>
			<AbsoluteFill
				style={{
					background: 'radial-gradient(90% 60% at 50% 45%, #9A1D12 0%, #3A0B06 70%, #1C0503 100%)',
					clipPath: `circle(${reveal}% at 50% 50%)`,
					overflow: 'hidden',
					opacity: 1 - exit,
				}}
			>
				{/* grid of dishes, popping on 8th notes */}
				<AbsoluteFill
					style={{
						transformOrigin: `${tx}px ${ty}px`,
						transform: `translate(${(540 - tx) * focus}px, ${(960 - ty) * focus}px) scale(${1 + focus * 1.3 + exit * 1.5})`,
					}}
				>
					{TILES.map((src, i) => {
						const k = ORDER.indexOf(i);
						const s = sp(f, fps, B(2 + k * 0.5), {damping: 10, stiffness: 230});
						const r = Math.floor(i / 4);
						const c = i % 4;
						return (
							<div
								key={src}
								style={{
									position: 'absolute',
									left: GL + c * (TW + GAP),
									top: GT + r * (TH + GAP),
									width: TW,
									height: TH,
									borderRadius: 16,
									overflow: 'hidden',
									transform: `scale(${s}) rotate(${(1 - s) * (i % 2 ? 14 : -14)}deg)`,
									boxShadow: i === TARGET && focus > 0 ? `0 0 0 ${4 / (1 + focus * 1.3)}px ${CREAM}, 0 30px 60px rgba(0,0,0,0.6)` : '0 16px 30px rgba(0,0,0,0.5)',
								}}
							>
								<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
								<div style={{position: 'absolute', inset: 0, background: '#1C0503', opacity: i === TARGET ? 0 : focus * 0.72}} />
							</div>
						);
					})}
				</AbsoluteFill>

				<StopHeader stop="STOP 03" place="浙江 · 杭州" brand="香香食局 · 湘菜餐饮" logo="logos/xx.png" color={RED} textColor={CREAM} start={6} />

				{/* 湘菜 不止于辣 — big, then docks above the grid */}
				<div
					style={{
						position: 'absolute',
						left: 0,
						right: 0,
						top: 560,
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						transformOrigin: '540px 0px',
						transform: `translateY(${shrink * -265}px) scale(${1 - shrink * 0.6})`,
						opacity: 1 - focus * 0.0,
					}}
				>
					<div style={{fontFamily: DISPLAY, fontSize: 300, color: CREAM, lineHeight: 1.05, transform: `scale(${sp(f, fps, 4, {damping: 9, stiffness: 180})})`, textShadow: '0 14px 0 rgba(0,0,0,0.3)'}}>湘菜</div>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: SANS, fontWeight: 900, fontSize: 130, color: '#FFD3B8', transform: `translateX(${shake}px) scale(${sp(f, fps, 12, {damping: 9, stiffness: 200})})`}}>
						不止于<span style={{color: '#FF5A3C', textShadow: '0 0 40px rgba(255,90,60,0.8)'}}>辣</span>
						<span style={{fontSize: 110, transform: `rotate(${Math.sin(f / 3) * 12}deg)`, display: 'inline-block'}}>🌶️</span>
					</div>
				</div>

				{/* the 14-dish series */}
				<div style={{position: 'absolute', left: 0, right: 0, top: 1500, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, fontFamily: SANS, fontWeight: 900, fontSize: 64, color: CREAM}}>
					{[
						{t: '一头羊', at: B(8.5)},
						{t: '→', at: B(9)},
						{t: '14 道菜', at: B(9), hl: true},
						{t: '→', at: B(9.5)},
						{t: '一个系列', at: B(9.5)},
					].map((p, i) => {
						const s = sp(f, fps, p.at + (i % 2) * 3, {damping: 11, stiffness: 220});
						return (
							<span
								key={i}
								style={{
									opacity: Math.min(1, s * 2),
									transform: `translateY(${(1 - s) * 40}px)`,
									color: p.hl ? '#fff' : undefined,
									background: p.hl ? RED : undefined,
									padding: p.hl ? '0 16px' : undefined,
									borderRadius: 14,
								}}
							>
								{p.t}
							</span>
						);
					})}
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 1610, textAlign: 'center', fontFamily: FUN, fontSize: 52, color: '#FFD84D', opacity: lerp(f, [B(10), B(10) + 6], [0, 1]), transform: `rotate(-3deg) scale(${sp(f, fps, B(10), {damping: 9})})`}}>
					一羊，吃出了花儿 ✿
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
