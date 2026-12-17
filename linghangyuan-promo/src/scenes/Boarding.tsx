import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {DotGrid} from '../components/common';
import {EASE_IN_OUT, lerp, sp} from '../lib/anim';
import {B, BEAT} from '../lib/timing';
import {C, FUN, MONO, NUM, SANS} from '../lib/theme';

const CREAM = '#FFF6E8';
const INK = '#14203A';
const PASS_TOP = 520;

const typed = (text: string, f: number, start: number, cps = 1.2) => {
	const chars = Array.from(text);
	const n = Math.max(0, Math.min(chars.length, Math.floor((f - start) * cps)));
	return chars.slice(0, n).join('');
};

const Field: React.FC<{label: string; value: string; f: number; at: number; big?: boolean}> = ({label, value, f, at, big}) => {
	const {fps} = useVideoConfig();
	const s = sp(f, fps, at, {damping: 16});
	return (
		<div style={{opacity: s, transform: `translateY(${(1 - s) * 20}px)`}}>
			<div style={{fontFamily: MONO, fontWeight: 600, fontSize: 24, letterSpacing: 3, color: '#7B869E'}}>{label}</div>
			<div style={{fontFamily: SANS, fontWeight: 900, fontSize: big ? 50 : 44, color: INK, marginTop: 4, minHeight: 64}}>{typed(value, f, at, 1.1)}</div>
		</div>
	);
};

export const Boarding: React.FC<{applicantName: string}> = ({applicantName}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = B(12);

	const up = lerp(f, [B(3), B(3) + 14], [0, 1], EASE_IN_OUT);
	const pass = sp(f, fps, B(3), {damping: 15, stiffness: 110});
	const stamp = sp(f, fps, B(8), {damping: 12, stiffness: 300});
	const shakeAmt = f >= B(8) && f < B(8) + 10 ? (1 - (f - B(8)) / 10) * 16 : 0;
	const shakeX = (random(`shx${f}`) - 0.5) * shakeAmt;
	const shakeY = (random(`shy${f}`) - 0.5) * shakeAmt;
	const cursorOn = Math.floor(f / (BEAT / 2)) % 2 === 0;
	const fade = lerp(f, [dur - 14, dur], [1, 0]);

	const line1 = typed('领杭员，', f, 8, 0.5);
	const line2 = typed('还缺一位剪辑师吗？', f, 8 + 8 / 0.5 + 2, 0.55);

	const bars = Array.from({length: 46}).map((_, i) => 2 + Math.floor(random(`bar${i}`) * 4) * 3);

	return (
		<AbsoluteFill style={{background: 'radial-gradient(100% 60% at 50% 40%, #13224A 0%, #050A18 75%)', overflow: 'hidden', opacity: fade}}>
			<DotGrid opacity={0.45} />
			<AbsoluteFill style={{transform: `translate(${shakeX}px, ${shakeY}px)`}}>
				{/* PS question */}
				<div
					style={{
						position: 'absolute',
						left: 90,
						right: 90,
						top: 720,
						transformOrigin: '0px 0px',
						transform: `translateY(${up * -540}px) scale(${1 - up * 0.3})`,
					}}
				>
					<div style={{fontFamily: FUN, fontSize: 130, color: C.orange, transform: `rotate(-8deg) scale(${sp(f, fps, 0, {damping: 9})})`, transformOrigin: 'left center', width: 240}}>PS.</div>
					<div style={{fontFamily: SANS, fontWeight: 900, fontSize: 92, color: C.white, lineHeight: 1.3, marginTop: 10, minHeight: 250, position: 'relative'}}>
						{line1}
						<br />
						{line2}
						<span style={{opacity: cursorOn && f < B(3.5) ? 1 : 0, color: C.orange, position: 'absolute'}}>▍</span>
					</div>
				</div>

				{/* boarding pass */}
				<div
					style={{
						position: 'absolute',
						left: 80,
						width: 920,
						top: PASS_TOP,
						transform: `translateY(${(1 - pass) * 1500}px) rotate(${(1 - pass) * 8}deg)`,
						borderRadius: 36,
						overflow: 'hidden',
						background: CREAM,
						boxShadow: '0 50px 100px rgba(0,0,0,0.6)',
					}}
				>
					<div style={{background: C.orange, padding: '30px 44px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
						<div>
							<div style={{fontFamily: SANS, fontWeight: 900, fontSize: 60, color: '#fff', lineHeight: 1.1}}>登机牌</div>
							<div style={{fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: 6, color: 'rgba(255,255,255,0.85)'}}>BOARDING PASS</div>
						</div>
						<div style={{textAlign: 'right'}}>
							<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 34, color: '#fff'}}>领杭员航空</div>
							<div style={{fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: 'rgba(255,255,255,0.85)'}}>LHY AIRLINES</div>
						</div>
					</div>

					<div style={{padding: '36px 44px 30px'}}>
						<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
							<div>
								<div style={{fontFamily: NUM, fontSize: 108, color: INK, lineHeight: 1}}>NOW</div>
								<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: '#7B869E'}}>出发 · 现在</div>
							</div>
							<div style={{flex: 1, margin: '0 30px', position: 'relative', height: 60}}>
								<div style={{position: 'absolute', top: 29, left: 0, right: 0, borderTop: `4px dashed ${C.orange}`}} />
								<div style={{position: 'absolute', top: 2, left: `${lerp(f, [B(3) + 6, B(5)], [0, 78], EASE_IN_OUT)}%`, fontSize: 48, lineHeight: '56px', color: C.orange}}>✈</div>
							</div>
							<div style={{textAlign: 'right'}}>
								<div style={{fontFamily: NUM, fontSize: 108, color: C.orange, lineHeight: 1}}>LHY</div>
								<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: '#7B869E'}}>到达 · 领杭员</div>
							</div>
						</div>

						<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 30, rowGap: 16, marginTop: 34}}>
							<Field label="乘客 PASSENGER" value={applicantName} f={f} at={B(4)} big />
							<Field label="航班 FLIGHT" value="LHY 2026" f={f} at={B(4.5)} big />
							<Field label="座位 SEAT" value="剪辑台 01" f={f} at={B(5)} />
							<Field label="登机口 GATE" value="星耀城 1917" f={f} at={B(5.5)} />
						</div>
						<div style={{marginTop: 16}}>
							<Field label="随身行李 SKILLS" value="剪映 · 剪辑 · 文案 · 字幕 · 配乐" f={f} at={B(6)} />
						</div>
						<div style={{marginTop: 16}}>
							<Field label="飞行记录 LOG" value="江西省博物馆宣传片 · 课程评选第一" f={f} at={B(6.5)} />
						</div>
					</div>

					{/* tear line */}
					<div style={{position: 'relative', height: 40}}>
						<div style={{position: 'absolute', left: -24, top: -4, width: 48, height: 48, borderRadius: 99, background: '#0A1430'}} />
						<div style={{position: 'absolute', right: -24, top: -4, width: 48, height: 48, borderRadius: 99, background: '#0A1430'}} />
						<div style={{position: 'absolute', left: 40, right: 40, top: 18, borderTop: '4px dashed #C9BFAE'}} />
					</div>
					<div style={{padding: '6px 44px 36px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between'}}>
						<div style={{display: 'flex', alignItems: 'flex-end', gap: 3, height: 90}}>
							{bars.map((w, i) => (
								<div key={i} style={{width: w, height: i % 9 === 0 ? 90 : 76, background: INK}} />
							))}
						</div>
						<div style={{fontFamily: MONO, fontWeight: 700, fontSize: 22, color: '#7B869E', textAlign: 'right', letterSpacing: 2}}>
							APPLY · VIDEO EDITOR
							<br />
							SEQ 001
						</div>
					</div>
				</div>

				{/* stamp */}
				<div
					style={{
						position: 'absolute',
						left: 660,
						top: 1300,
						width: 320,
						height: 320,
						borderRadius: 999,
						border: '10px solid #D7262E',
						boxShadow: 'inset 0 0 0 6px rgba(215,38,46,0.0), 0 0 0 4px rgba(215,38,46,0.35)',
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						justifyContent: 'center',
						color: '#D7262E',
						transform: `rotate(-16deg) scale(${2.6 - 1.6 * stamp})`,
						opacity: f < B(8) ? 0 : Math.min(0.94, stamp * 3),
						mixBlendMode: 'multiply',
					}}
				>
					<div style={{fontFamily: MONO, fontWeight: 800, fontSize: 30, letterSpacing: 6}}>APPLIED</div>
					<div style={{fontFamily: SANS, fontWeight: 900, fontSize: 88, lineHeight: 1.15}}>已投递</div>
					<div style={{fontFamily: MONO, fontWeight: 800, fontSize: 26, letterSpacing: 4}}>★ 2026 ★</div>
				</div>
			</AbsoluteFill>

			{/* sign-off + credits */}
			<div style={{position: 'absolute', left: 80, right: 80, top: 1622, textAlign: 'center', opacity: lerp(f, [B(9), B(9) + 10], [0, 1])}}>
				<div style={{fontFamily: FUN, fontSize: 50, color: C.yellow}}>一份会动的简历，请查收 ✉</div>
				<div style={{fontFamily: SANS, fontWeight: 400, fontSize: 18, color: 'rgba(255,255,255,0.55)', marginTop: 14, lineHeight: 1.4}}>
					音乐：Super Power Pop Rock — Kara Square（CC BY 3.0）
					<br />
					图片：钱江新城夜景 — Nat4Eben / Wikimedia Commons（CC BY-SA 4.0）· 龙羊峡卫星图 — NASA Earth Observatory / Landsat 8
					<br />
					案例封面来自各品牌视频号
				</div>
			</div>
		</AbsoluteFill>
	);
};
