import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharsIn, Compass} from '../components/common';
import {EASE_IN, lerp, sp} from '../lib/anim';
import {B} from '../lib/timing';
import {C, MONO, SANS} from '../lib/theme';

export const Outro: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = B(8);
	const lock = sp(f, fps, B(3), {damping: 14});
	const exit = lerp(f, [dur - 8, dur], [0, 1], EASE_IN);

	return (
		<AbsoluteFill style={{background: C.navy, overflow: 'hidden'}}>
			<AbsoluteFill style={{opacity: 1 - exit, transform: `scale(${1 + exit * 0.08})`}}>
				<Img
					src={staticFile('photos/hangzhou.jpg')}
					style={{position: 'absolute', height: '100%', left: '50%', top: 0, transform: `translateX(-50%) scale(${lerp(f, [0, dur], [1.1, 1.2], (t) => t)})`, filter: 'blur(10px) brightness(0.35) saturate(1.3)'}}
				/>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,10,24,0.5), rgba(5,10,24,0.9))'}} />
				<Compass size={1300} progress={lerp(f, [0, 30], [0, 1])} rotate={f * 0.4} opacity={0.22} style={{position: 'absolute', left: -110, top: 310}} />

				<div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
					<CharsIn text="让好品牌，" start={2} stagger={3} style={{fontFamily: SANS, fontWeight: 900, fontSize: 132, color: C.white}} />
					<CharsIn
						text="被更多人看见"
						start={B(1)}
						stagger={3}
						from="zoom"
						style={{fontFamily: SANS, fontWeight: 900, fontSize: 132, color: C.white}}
						charStyle={(i) => (i >= 4 ? {color: C.orange, textShadow: '0 0 40px rgba(255,90,31,0.7)'} : undefined)}
					/>
				</div>

				<div style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: lock, transform: `translateY(${(1 - lock) * 60}px)`}}>
					<div style={{width: 120 + 400 * lock, height: 4, background: C.cyan, marginBottom: 46}} />
					<div style={{fontFamily: SANS, fontWeight: 900, fontSize: 96, letterSpacing: 18, color: C.white}}>领杭员文化传媒</div>
					<div style={{fontFamily: MONO, fontWeight: 600, fontSize: 30, letterSpacing: 8, color: C.cyan, marginTop: 18}}>LINGHANGYUAN MEDIA · HANGZHOU</div>
					<div style={{display: 'flex', gap: 18, marginTop: 50, fontFamily: SANS, fontWeight: 700, fontSize: 38, color: '#D6E6FF', opacity: lerp(f, [B(5), B(5) + 8], [0, 1])}}>
						IP 孵化 <span style={{color: C.cyan}}>/</span> 短视频 <span style={{color: C.cyan}}>/</span> 创始人 IP
					</div>
				</div>
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'white', opacity: lerp(f, [0, 6], [0.7, 0])}} />
		</AbsoluteFill>
	);
};
