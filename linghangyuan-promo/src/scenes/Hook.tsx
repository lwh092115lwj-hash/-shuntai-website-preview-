import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {CharsIn, DotGrid} from '../components/common';
import {EASE_IN, EASE_IN_OUT, lerp, sp} from '../lib/anim';
import {B} from '../lib/timing';
import {BRUSH, C, FUN, MONO, SANS} from '../lib/theme';

const ROW_Y = 860;
const SLOT = 250;
const GLYPH = 232;

/** 领航员 → red-pen correction → 领杭员: the company name is a pun. */
export const Hook: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();

	// whole word lifts away at bar 2 to make room for the claim
	const lift = lerp(f, [B(8), B(8) + 14], [0, 1], EASE_IN_OUT);
	// zoom-through into the next scene
	const zoom = lerp(f, [B(11) + 6, B(12)], [1, 5], EASE_IN);
	const zoomFade = lerp(f, [B(11) + 10, B(12)], [1, 0], EASE_IN);
	const drift = lerp(f, [0, B(12)], [1, 1.07], (t) => t);

	const charIn = (i: number) => sp(f, fps, i * 3, {damping: 12, stiffness: 200});

	// red strike through 航
	const strikeD = `M ${540 - 118} ${ROW_Y + 6} Q 540 ${ROW_Y - 22} ${540 + 122} ${ROW_Y - 4}`;
	const strike = evolvePath(lerp(f, [B(2), B(2) + 7], [0, 1]), strikeD);
	const strike2D = `M ${540 - 110} ${ROW_Y + 34} Q 540 ${ROW_Y + 8} ${540 + 114} ${ROW_Y + 22}`;
	const strike2 = evolvePath(lerp(f, [B(2) + 5, B(2) + 11], [0, 1]), strike2D);

	// 航 falls out, the correction drops into the slot
	const fall = lerp(f, [B(5), B(5) + 14], [0, 1], EASE_IN);
	const corrIn = sp(f, fps, B(3), {damping: 9, stiffness: 220});
	const corrMove = lerp(f, [B(5) + 3, B(5) + 15], [0, 1], EASE_IN_OUT);
	const settle = lerp(f, [B(5) + 12, B(5) + 18], [0, 1]);

	const cap1 = sp(f, fps, B(4), {damping: 10});
	const cap1Out = lerp(f, [B(6) - 4, B(6)], [1, 0]);
	const cap2 = sp(f, fps, B(6), {damping: 10});
	const cap2Out = lerp(f, [B(8) - 3, B(8) + 3], [1, 0]);

	const corrX = 540;
	const corrY = lerp(corrMove, [0, 1], [ROW_Y - 230, ROW_Y], (t) => t);

	return (
		<AbsoluteFill style={{background: 'radial-gradient(120% 70% at 50% 45%, #111A33 0%, #050A18 70%)', overflow: 'hidden'}}>
			<DotGrid opacity={0.5} />
			<AbsoluteFill style={{transform: `scale(${drift * zoom})`, opacity: zoomFade, filter: `blur(${(zoom - 1) * 3}px)`}}>
				{/* ---- the word ---- */}
				<AbsoluteFill style={{transform: `translateY(${lift * -330}px) scale(${1 - lift * 0.42})`, transformOrigin: `540px ${ROW_Y}px`}}>
					{['领', '航', '员'].map((ch, i) => {
						const s = charIn(i);
						const isMid = i === 1;
						return (
							<div
								key={ch}
								style={{
									position: 'absolute',
									left: 540 + (i - 1) * SLOT - SLOT / 2,
									top: ROW_Y - GLYPH * 0.62,
									width: SLOT,
									textAlign: 'center',
									fontFamily: SANS,
									fontWeight: 900,
									fontSize: GLYPH,
									lineHeight: 1.2,
									color: C.white,
									opacity: Math.min(1, s * 1.5) * (isMid ? 1 - fall : 1),
									transform: `scale(${1.6 - 0.6 * s}) ${isMid ? `translateY(${fall * 520}px) rotate(${fall * 38}deg)` : ''}`,
									filter: `blur(${(1 - s) * 18}px)`,
								}}
							>
								{ch}
							</div>
						);
					})}
					{/* settled 杭 in the slot */}
					<div
						style={{
							position: 'absolute',
							left: 540 - SLOT / 2,
							top: ROW_Y - GLYPH * 0.62,
							width: SLOT,
							textAlign: 'center',
							fontFamily: SANS,
							fontWeight: 900,
							fontSize: GLYPH,
							lineHeight: 1.2,
							color: settle < 1 ? '#FFB199' : C.white,
							opacity: settle,
							textShadow: `0 0 ${40 * (1 - lift)}px rgba(255,90,31,${0.7 * settle})`,
						}}
					>
						杭
					</div>
					{/* strike marks travel with the falling glyph */}
					<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - fall, transform: `translateY(${fall * 520}px) rotate(${fall * 20}deg)`, transformOrigin: `540px ${ROW_Y}px`}}>
						<path d={strikeD} stroke="#FF3B30" strokeWidth={16} strokeLinecap="round" fill="none" strokeDasharray={strike.strokeDasharray} strokeDashoffset={strike.strokeDashoffset} />
						<path d={strike2D} stroke="#FF3B30" strokeWidth={12} strokeLinecap="round" fill="none" strokeDasharray={strike2.strokeDasharray} strokeDashoffset={strike2.strokeDashoffset} />
					</svg>
					{/* the correction, written in red brush */}
					<div
						style={{
							position: 'absolute',
							left: corrX - 150,
							top: corrY - 150,
							width: 300,
							height: 300,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontFamily: BRUSH,
							fontSize: 210,
							color: '#FF3B30',
							opacity: corrIn * (1 - settle),
							transform: `scale(${corrIn * (1 + corrMove * 0.1)}) rotate(${-9 * (1 - corrMove)}deg)`,
							textShadow: '0 6px 24px rgba(255,59,48,0.45)',
						}}
					>
						杭
					</div>
					<div
						style={{
							position: 'absolute',
							left: 0,
							right: 0,
							top: ROW_Y + 170,
							textAlign: 'center',
							fontFamily: MONO,
							fontWeight: 600,
							fontSize: 34,
							letterSpacing: 14,
							color: C.mute,
							opacity: lerp(f, [8, 20], [0, 1]) * (1 - lift),
						}}
					>
						LǏNG · HÁNG · YUÁN
					</div>
				</AbsoluteFill>

				{/* ---- captions ---- */}
				<div style={{position: 'absolute', left: 0, right: 0, top: 1160, display: 'flex', justifyContent: 'center', opacity: cap1Out, transform: `scale(${cap1}) rotate(${(1 - cap1) * -8}deg)`}}>
					<div style={{fontFamily: FUN, fontSize: 92, color: C.yellow, textShadow: '0 6px 0 rgba(0,0,0,0.35)'}}>不是错别字 ✋</div>
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 1160, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, opacity: cap2Out * Math.min(1, cap2 * 2), transform: `scale(${0.6 + cap2 * 0.4})`, fontFamily: FUN, fontSize: 92, color: C.white}}>
					是
					<span style={{background: C.orange, color: C.white, padding: '0 20px', borderRadius: 18, transform: 'rotate(-3deg)', display: 'inline-block'}}>杭州</span>
					的「杭」
				</div>

				{/* ---- the claim ---- */}
				<div style={{position: 'absolute', left: 0, right: 0, top: 930, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
					<CharsIn text="在杭州，" start={B(8) + 6} stagger={3} style={{fontFamily: SANS, fontWeight: 900, fontSize: 140, color: C.white, opacity: f < B(8) ? 0 : 1}} />
					<CharsIn
						text="给品牌领航"
						start={B(9)}
						stagger={3}
						from="zoom"
						style={{fontFamily: SANS, fontWeight: 900, fontSize: 140, color: C.white, opacity: f < B(8) ? 0 : 1}}
						charStyle={(i) => (i >= 3 ? {color: C.orange, textShadow: `0 0 40px rgba(255,90,31,0.7)`} : undefined)}
					/>
					<div
						style={{
							marginTop: 30,
							fontFamily: MONO,
							fontSize: 34,
							letterSpacing: 8,
							color: C.cyan,
							opacity: lerp(f, [B(10), B(10) + 8], [0, 1]),
							transform: `translateY(${lerp(f, [B(10), B(10) + 10], [30, 0])}px)`,
						}}
					>
						{'>> NAVIGATING BRANDS'}
					</div>
				</div>
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'white', opacity: lerp(f, [B(12) - 4, B(12)], [0, 0.9], EASE_IN)}} />
		</AbsoluteFill>
	);
};
