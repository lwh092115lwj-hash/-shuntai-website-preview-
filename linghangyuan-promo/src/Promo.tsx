import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {Hud} from './components/Hud';
import {lerp} from './lib/anim';
import {B, TOTAL_FRAMES} from './lib/timing';
import './lib/theme';
import {Boarding} from './scenes/Boarding';
import {Hook} from './scenes/Hook';
import {Outro} from './scenes/Outro';
import {Reveal} from './scenes/Reveal';
import {Route} from './scenes/Route';
import {Salmon} from './scenes/Salmon';
import {Wall} from './scenes/Wall';
import {Wine} from './scenes/Wine';
import {Xiang} from './scenes/Xiang';

export type PromoProps = {
	readonly applicantName: string;
};

type Sfx = {at: number; src: string; vol: number; trim?: number};

// Sound design, placed on the beat grid (B = beats from the top).
const SFX: Sfx[] = [
	// hook
	{at: 0, src: 'impact-bass-1', vol: 0.45},
	{at: B(2), src: 'whoosh-short', vol: 0.55},
	{at: B(3), src: 'pop', vol: 0.8},
	{at: B(4), src: 'pop', vol: 0.5},
	{at: B(5), src: 'whoosh-short', vol: 0.5},
	{at: B(5) + 13, src: 'click', vol: 0.7},
	{at: B(6), src: 'pop', vol: 0.5},
	{at: B(8), src: 'whoosh', vol: 0.45},
	{at: 0, src: 'riser', vol: 0.5, trim: 95},
	// reveal
	{at: B(12), src: 'impact-bass-1', vol: 0.6},
	{at: B(12), src: 'glitch-1', vol: 0.16},
	{at: B(14), src: 'pop', vol: 0.45},
	{at: B(14.75), src: 'pop', vol: 0.45},
	{at: B(15.5), src: 'pop', vol: 0.45},
	{at: B(16.25), src: 'pop', vol: 0.45},
	{at: B(20) - 9, src: 'whoosh', vol: 0.6},
	// route
	{at: B(22) - 2, src: 'ping', vol: 0.4},
	{at: B(24) - 2, src: 'ping', vol: 0.4},
	{at: B(26) - 2, src: 'ping', vol: 0.4},
	{at: B(28) - 8, src: 'whoosh', vol: 0.7},
	// salmon
	{at: B(28) + 6, src: 'typing', vol: 0.22},
	{at: B(30.5), src: 'ping', vol: 0.45},
	{at: B(31), src: 'whoosh-short', vol: 0.45},
	{at: B(31.5), src: 'whoosh', vol: 0.4},
	{at: B(32) + 2, src: 'pop', vol: 0.45},
	{at: B(34), src: 'whoosh-short', vol: 0.4},
	{at: B(35), src: 'whoosh-short', vol: 0.4},
	{at: B(36), src: 'whoosh-short', vol: 0.4},
	{at: B(37), src: 'whoosh-short', vol: 0.4},
	{at: B(40) - 9, src: 'whoosh', vol: 0.65},
	// wine
	{at: B(40) + 4, src: 'whoosh-short', vol: 0.35},
	{at: B(42), src: 'impact-bass-1', vol: 0.55},
	{at: B(42), src: 'typing', vol: 0.18},
	{at: B(44), src: 'whoosh-short', vol: 0.5},
	{at: B(45), src: 'whoosh-short', vol: 0.5},
	{at: B(46), src: 'whoosh-short', vol: 0.5},
	{at: B(44) + 6, src: 'pop', vol: 0.35},
	{at: B(45) + 6, src: 'pop', vol: 0.35},
	{at: B(46) + 6, src: 'pop', vol: 0.35},
	{at: B(48), src: 'pop', vol: 0.6},
	{at: B(52) - 10, src: 'whoosh', vol: 0.6},
	// xiang
	{at: B(52) + 4, src: 'impact-bass-1', vol: 0.5},
	...Array.from({length: 12}).map((_, k) => ({at: B(54 + k * 0.5), src: 'pop', vol: 0.32})),
	{at: B(60), src: 'whoosh-short', vol: 0.5},
	{at: B(60.5), src: 'click', vol: 0.45},
	{at: B(61), src: 'click', vol: 0.45},
	{at: B(61.5), src: 'click', vol: 0.45},
	{at: B(62), src: 'sparkle', vol: 0.45},
	{at: B(64) - 10, src: 'whoosh', vol: 0.6},
	// wall
	{at: B(64) + 2, src: 'impact-bass-2', vol: 0.45},
	{at: B(65.5), src: 'pop', vol: 0.45},
	{at: B(66), src: 'pop', vol: 0.45},
	{at: B(66.5), src: 'pop', vol: 0.45},
	{at: B(68), src: 'ping', vol: 0.35},
	{at: B(69.5), src: 'pop', vol: 0.5},
	{at: B(70), src: 'pop', vol: 0.5},
	{at: B(70.5), src: 'pop', vol: 0.5},
	{at: B(72) - 8, src: 'whoosh', vol: 0.5},
	// outro
	{at: B(72), src: 'impact-bass-1', vol: 0.5},
	{at: B(75), src: 'sparkle', vol: 0.45},
	// boarding
	{at: B(80), src: 'pop', vol: 0.5},
	{at: B(80) + 8, src: 'typing', vol: 0.35},
	{at: B(83), src: 'whoosh', vol: 0.6},
	{at: B(84), src: 'typing', vol: 0.25},
	{at: B(85.5), src: 'typing', vol: 0.25},
	{at: B(88), src: 'impact-bass-1', vol: 0.7},
	{at: B(88) + 3, src: 'chime', vol: 0.5},
];

export const Promo: React.FC<PromoProps> = ({applicantName}) => {
	return (
		<AbsoluteFill style={{backgroundColor: '#050A18'}}>
			<Sequence name="01 开场 · 领杭员≠领航员" from={0} durationInFrames={B(12)}>
				<Hook />
			</Sequence>
			<Sequence name="02 品牌亮相" from={B(12)} durationInFrames={B(8)}>
				<Reveal />
			</Sequence>
			<Sequence name="03 本次航线" from={B(20)} durationInFrames={B(8)}>
				<Route />
			</Sequence>
			<Sequence name="04 STOP01 龙羊峡三文鱼" from={B(28)} durationInFrames={B(12)}>
				<Salmon />
			</Sequence>
			<Sequence name="05 STOP02 黄关黄酒" from={B(40)} durationInFrames={B(12)}>
				<Wine />
			</Sequence>
			<Sequence name="06 STOP03 香香食局" from={B(52)} durationInFrames={B(12)}>
				<Xiang />
			</Sequence>
			<Sequence name="07 作品墙" from={B(64)} durationInFrames={B(8)}>
				<Wall />
			</Sequence>
			<Sequence name="08 品牌收尾" from={B(72)} durationInFrames={B(8)}>
				<Outro />
			</Sequence>
			<Sequence name="09 登机牌" from={B(80)} durationInFrames={TOTAL_FRAMES - B(80)}>
				<Boarding applicantName={applicantName} />
			</Sequence>

			<Sequence name="HUD" layout="none">
				<Hud />
			</Sequence>

			<Audio
				name="Music · Super Power Pop Rock"
				src={staticFile('music.wav')}
				volume={(f) => lerp(f, [0, 4, B(86), TOTAL_FRAMES], [0, 0.6, 0.6, 0], (t) => t)}
			/>
			{SFX.map((s, i) => (
				<Sequence key={i} name={`sfx ${s.src}`} from={s.at} layout="none">
					<Audio src={staticFile(`sfx/${s.src}.mp3`)} volume={s.vol * 0.75} trimBefore={s.trim} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
