import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {lerp} from '../lib/anim';
import '../lib/theme';
import {DrawingFrame} from './Frame';
import {K} from './kit';
import {SheetCover, SheetFront} from './SheetsA';
import {SheetEdit, SheetEnd, SheetIntern, SheetMedal, SheetSpecs, SheetWhy} from './SheetsB';
import {Bar, Bt, INTRO_FRAMES, SHEETS, WIPE} from './timing';

export type IntroProps = {
	readonly name: string;
};

const S = (id: (typeof SHEETS)[number]['id']) => Bar(SHEETS.find((s) => s.id === id)!.bar);

type Sfx = {at: number; src: string; vol: number; trim?: number};

const SFX: Sfx[] = [
	// cover: command line + rectangle
	{at: 4, src: 'typing', vol: 0.22},
	{at: Bt(6), src: 'key-press', vol: 0.4},
	{at: Bt(7), src: 'click-soft', vol: 0.5},
	{at: Bt(10), src: 'click-soft', vol: 0.5},
	{at: Bt(11), src: 'key-press', vol: 0.4},
	// sheet changes
	...SHEETS.slice(1).map((s) => ({at: Bar(s.bar) - 3, src: 'whoosh-short', vol: 0.4})),
	{at: S('front'), src: 'impact-bass-2', vol: 0.35},
	// front view
	{at: S('front') + Bt(5), src: 'pop', vol: 0.35},
	{at: S('front') + Bt(6), src: 'pop', vol: 0.35},
	...[8, 9, 10, 11].map((b) => ({at: S('front') + Bt(b), src: 'click-soft', vol: 0.3})),
	// specs
	...[1, 4, 7, 10].map((b) => ({at: S('specs') + Bt(b), src: 'click', vol: 0.3})),
	// medal
	{at: S('medal') + Bt(3), src: 'impact-bass-1', vol: 0.4},
	{at: S('medal') + Bt(4), src: 'sparkle', vol: 0.35},
	{at: S('medal') + Bt(7), src: 'click-soft', vol: 0.3},
	// edit
	{at: S('edit') + Bt(4), src: 'click', vol: 0.3},
	{at: S('edit') + Bt(6), src: 'click', vol: 0.3},
	{at: S('edit') + Bt(9), src: 'impact-bass-1', vol: 0.35},
	// intern
	...[0, 1, 2, 3].map((i) => ({at: S('intern') + Bt(1.5 + i * 1.5) + Bt(0.75), src: 'pop', vol: 0.3})),
	{at: S('intern') + Bt(10), src: 'ping', vol: 0.35},
	// why
	{at: S('why') + Bt(9), src: 'click', vol: 0.35},
	// end
	{at: S('end') + Bt(7), src: 'pop', vol: 0.45},
	{at: S('end') + Bt(7) + 2, src: 'chime', vol: 0.4},
];

const SCENES: Record<(typeof SHEETS)[number]['id'], React.FC<{name: string}>> = {
	hook: SheetCover,
	front: SheetFront,
	specs: SheetSpecs,
	medal: SheetMedal,
	edit: SheetEdit,
	intern: SheetIntern,
	why: SheetWhy,
	end: SheetEnd,
};

export const Intro: React.FC<IntroProps> = ({name}) => {
	return (
		<AbsoluteFill style={{backgroundColor: K.paper}}>
			{SHEETS.map((s, i) => {
				const Scene = SCENES[s.id];
				const from = Bar(s.bar);
				const last = i === SHEETS.length - 1;
				const dur = last ? INTRO_FRAMES - from : Bar(s.bar + s.bars) - from + WIPE;
				return (
					<Sequence key={s.id} name={`${String(i + 1).padStart(2, '0')} ${s.title}`} from={from} durationInFrames={dur} premountFor={30}>
						<Scene name={name} />
					</Sequence>
				);
			})}
			<Sequence name="图框" layout="none">
				<DrawingFrame name={name} />
			</Sequence>
			<Audio
				name="Music · Des Musiques Différentes"
				src={staticFile('intro/music.wav')}
				volume={(f) => lerp(f, [0, 3, INTRO_FRAMES - Bar(1), INTRO_FRAMES], [0, 0.7, 0.7, 0], (t) => t)}
			/>
			{SFX.map((s, i) => (
				<Sequence key={i} name={`sfx ${s.src}`} from={s.at} layout="none">
					<Audio src={staticFile(`sfx/${s.src}.mp3`)} volume={s.vol} trimBefore={s.trim} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
