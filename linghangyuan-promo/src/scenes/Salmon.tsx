import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharsIn, HandCircle, Odometer, StopHeader} from '../components/common';
import {EASE_IN, EASE_IN_OUT, EASE_OUT, lerp, sp} from '../lib/anim';
import {B} from '../lib/timing';
import {C, FUN, MONO, NUM, SANS} from '../lib/theme';

const ORANGE = '#FF6A3D';
const CARDS = [
	{src: 'covers/lyx_10.jpg', tag: '溯源 Vlog'},
	{src: 'covers/lyx_00.jpg', tag: '直播'},
	{src: 'covers/lyx_11.jpg', tag: '美食教程'},
	{src: 'covers/lyx_12.jpg', tag: '产品种草'},
	{src: 'covers/lyx_02.jpg', tag: '年货节'},
];
const CARD_W = 430;
const CARD_H = CARD_W / 0.766;
const FLOW_Y = 1000;

const Mountains: React.FC<{f: number}> = ({f}) => (
	<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
		<defs>
			<linearGradient id="lake" x1="0" x2="0" y1="0" y2="1">
				<stop offset="0" stopColor="#1C6E8C" />
				<stop offset="1" stopColor="#061A2E" />
			</linearGradient>
		</defs>
		<g transform={`translate(${-f * 0.3} 0)`}>
			<polygon points="-40,1420 150,1170 300,1290 480,1060 660,1250 840,1110 1140,1330 1140,1920 -40,1920" fill="#1A4C73" opacity={0.75} />
			<polygon points="440,1110 480,1060 525,1118 500,1108 480,1124 458,1106" fill="#E8F7FF" />
			<polygon points="805,1150 840,1110 878,1146 858,1140 842,1152 822,1140" fill="#E8F7FF" />
			<polygon points="120,1210 150,1170 185,1204 166,1198 150,1212 135,1200" fill="#E8F7FF" />
		</g>
		<g transform={`translate(${f * 0.5} 0)`}>
			<polygon points="-80,1580 160,1380 360,1520 580,1330 790,1530 980,1420 1180,1540 1180,1920 -80,1920" fill="#0D3558" />
			<polygon points="540,1366 580,1330 622,1370 600,1362 580,1378 560,1362" fill="#DDF3FF" />
		</g>
		<rect x={0} y={1640} width={1080} height={280} fill="url(#lake)" />
		{Array.from({length: 7}).map((_, i) => (
			<rect key={i} x={((i * 173 + f * 2) % 1200) - 120} y={1680 + i * 30} width={160} height={4} rx={2} fill="#BDEBFF" opacity={0.25} />
		))}
	</svg>
);

export const Salmon: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = B(12);

	// --- phase A: altitude ---
	const altP = lerp(f, [6, B(2.5)], [0, 1], (t) => t);
	const aOut = lerp(f, [B(3) - 4, B(3) + 4], [0, 1], EASE_IN);

	// --- phase B: coverflow, advances one card per beat ---
	let center = 0;
	for (let k = 1; k < CARDS.length; k++) center += sp(f, fps, B(5 + k), {damping: 16, stiffness: 160});
	const activeIdx = Math.round(center);
	const exit = lerp(f, [dur - 9, dur], [0, 1], EASE_IN);

	return (
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #0A2442 0%, #0B3A5C 55%, #082036 100%)', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translateX(${exit * -1080}px)`, filter: `blur(${exit * 24}px)`}}>
				<Mountains f={f} />
				{/* snow */}
				{Array.from({length: 70}).map((_, i) => {
					const x = random(`sx${i}`) * 1080;
					const sp0 = 1.2 + random(`sv${i}`) * 2.4;
					const y = ((random(`sy${i}`) * 1920 + f * sp0 * 2) % 2000) - 40;
					const r = 2 + random(`sr${i}`) * 5;
					return <div key={i} style={{position: 'absolute', left: x + Math.sin((f + i * 20) / 18) * 14, top: y, width: r, height: r, borderRadius: 99, background: 'white', opacity: 0.35 + random(`so${i}`) * 0.5}} />;
				})}

				{/* phase A backdrop — satellite lock-on over the reservoir */}
				<AbsoluteFill style={{opacity: 1 - aOut}}>
					<Img
						src={staticFile('photos/longyangxia_sat.jpg')}
						style={{
							position: 'absolute',
							width: 1920,
							height: 1920,
							left: 540 - 1250,
							top: 720 - 770,
							transformOrigin: '1250px 770px',
							transform: `scale(${lerp(f, [0, B(3)], [1.4, 2.4], EASE_IN_OUT)}) rotate(${lerp(f, [0, B(3)], [-6, 0], EASE_IN_OUT)}deg)`,
							filter: 'saturate(0.8) brightness(0.62) contrast(1.1)',
						}}
					/>
					<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,25,46,0.75) 0%, rgba(6,25,46,0.25) 40%, rgba(6,25,46,0.85) 100%)'}} />
					<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
						{(() => {
							const lock = lerp(f, [4, 18], [260, 150], EASE_OUT);
							return (
								<g stroke="#BDEBFF" strokeWidth={4} fill="none" opacity={0.85}>
									<path d={`M ${540 - lock} ${720 - lock + 40} v -40 h 40 M ${540 + lock - 40} ${720 - lock} h 40 v 40 M ${540 + lock} ${720 + lock - 40} v 40 h -40 M ${540 - lock + 40} ${720 + lock} h -40 v -40`} />
									<line x1={540} y1={720 - 30} x2={540} y2={720 + 30} />
									<line x1={540 - 30} y1={720} x2={540 + 30} y2={720} />
								</g>
							);
						})()}
					</svg>
					<div style={{position: 'absolute', left: 80, right: 80, top: 1640, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 600, fontSize: 26, color: '#BDEBFF', letterSpacing: 2}}>
						<span>SAT · LANDSAT 8</span>
						<span>N36°07′ E100°55′ · LOCKED</span>
					</div>
				</AbsoluteFill>

				<StopHeader stop="STOP 01" place="青海 · 龙羊峡" brand="龙羊峡三文鱼 · 生鲜" logo="logos/lyx.png" color={ORANGE} />

				{/* phase A — altitude counter */}
				<div style={{position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - aOut, transform: `translateY(${aOut * -120}px) scale(${1 - aOut * 0.2})`}}>
					<div style={{fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: 10, color: '#BDEBFF', opacity: lerp(f, [2, 10], [0, 1])}}>ALTITUDE · 海拔</div>
					<div style={{display: 'flex', alignItems: 'flex-end', gap: 10}}>
						<Odometer target={2600} progress={altP} digits={4} fontSize={280} fontFamily={NUM} color={C.white} />
						<div style={{fontFamily: NUM, fontSize: 130, color: ORANGE, marginBottom: 46}}>M</div>
					</div>
					<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 56, color: C.white, opacity: lerp(f, [B(1.5), B(1.5) + 8], [0, 1])}}>
						青藏高原 · 雪域活水
					</div>
				</div>

				{/* phase B — headline */}
				<div style={{position: 'absolute', left: 80, top: 330, opacity: f < B(3) ? 0 : 1}}>
					<CharsIn
						text="把 2600 米的鲜，"
						start={B(3)}
						stagger={2}
						style={{fontFamily: SANS, fontWeight: 900, fontSize: 92, color: C.white}}
						charStyle={(i) => (i >= 2 && i <= 5 ? {color: ORANGE, fontFamily: NUM, fontWeight: 400, fontSize: 104} : undefined)}
					/>
					<CharsIn text="送进你的手机里" start={B(3.5)} stagger={2} style={{fontFamily: SANS, fontWeight: 900, fontSize: 92, color: C.white, marginTop: 6}} />
				</div>

				{/* coverflow */}
				<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, perspective: 1500}}>
					{CARDS.map((c, i) => {
						const d = i - center;
						const fly = sp(f, fps, B(3.5) + i * 2, {damping: 15, stiffness: 120});
						const ad = Math.abs(d);
						return (
							<div
								key={c.src}
								style={{
									position: 'absolute',
									left: 540 - CARD_W / 2,
									top: FLOW_Y - CARD_H / 2,
									width: CARD_W,
									height: CARD_H,
									zIndex: 100 - Math.round(ad * 10),
									transform: `translateX(${d * 290}px) translateY(${(1 - fly) * 1300}px) translateZ(${-ad * 260}px) rotateY(${Math.max(-50, Math.min(50, -d * 38))}deg)`,
									filter: `brightness(${1 - Math.min(0.55, ad * 0.35)})`,
									opacity: fly < 0.02 ? 0 : Math.max(0, Math.min(1, 2.7 - ad)),
								}}
							>
								<div style={{width: '100%', height: '100%', borderRadius: 26, overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,0.55), 0 0 0 3px rgba(255,255,255,0.18)'}}>
									<Img src={staticFile(c.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
								</div>
							</div>
						);
					})}
				</div>

				{/* annotation on the 溯源 vlog's likes */}
				{f > B(4) && f < B(6) + 2 ? (
					<>
						<HandCircle cx={540 + CARD_W / 2 - 62} cy={FLOW_Y + CARD_H / 2 - 22} rx={84} ry={36} progress={lerp(f, [B(4) + 2, B(4) + 12], [0, 1])} />
						<div
							style={{
								position: 'absolute',
								left: 650,
								top: FLOW_Y + CARD_H / 2 + 26,
								fontFamily: FUN,
								fontSize: 54,
								color: C.yellow,
								transform: `rotate(-6deg) scale(${sp(f, fps, B(4) + 8, {damping: 9})})`,
								textShadow: '0 4px 0 rgba(0,0,0,0.5)',
								opacity: lerp(f, [B(6) - 4, B(6) + 2], [1, 0]),
							}}
						>
							4784 个赞！
						</div>
					</>
				) : null}

				{/* chips */}
				<div style={{position: 'absolute', left: 0, right: 0, top: 1420, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: lerp(f, [B(4.5), B(5)], [0, 1])}}>
					<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 46, color: C.white}}>
						一条鱼，<span style={{color: ORANGE}}>五种讲法</span>
					</div>
					<div style={{display: 'flex', gap: 14}}>
						{CARDS.map((c, i) => {
							const on = i === activeIdx;
							return (
								<div
									key={c.tag}
									style={{
										fontFamily: SANS,
										fontWeight: 700,
										fontSize: 32,
										padding: '10px 20px',
										borderRadius: 999,
										background: on ? ORANGE : 'rgba(255,255,255,0.1)',
										color: on ? '#fff' : 'rgba(255,255,255,0.75)',
										transform: `scale(${on ? 1.1 : 1})`,
										border: '2px solid rgba(255,255,255,0.2)',
									}}
								>
									{c.tag}
								</div>
							);
						})}
					</div>
				</div>
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'white', opacity: lerp(f, [0, 6], [0.8, 0], EASE_IN_OUT)}} />
		</AbsoluteFill>
	);
};
