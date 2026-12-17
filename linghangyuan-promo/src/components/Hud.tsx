import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {pad2} from '../lib/anim';
import {B, BEAT, SCENES, TOTAL_FRAMES} from '../lib/timing';
import {MONO} from '../lib/theme';

/**
 * Editor's viewfinder overlay: REC light, running timecode, corner brackets
 * and a mini NLE timeline with a playhead — the film shows its own edit.
 */
export const Hud: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = Math.floor(f / fps);
	const tc = `00:${pad2(Math.floor(s / 60))}:${pad2(s % 60)}:${pad2(f % fps)}`;
	const recOn = Math.floor(f / BEAT) % 2 === 0;
	const intro = Math.min(1, f / 10);
	const fadeOut = f > TOTAL_FRAMES - 24 ? Math.max(0, (TOTAL_FRAMES - f) / 24) : 1;
	const scene = SCENES.find((sc) => f >= B(sc.start) && f < B(sc.start + sc.beats)) ?? SCENES[SCENES.length - 1];

	const left = 80;
	const width = 1080 - 160;
	const corner = (style: React.CSSProperties) => (
		<div style={{position: 'absolute', width: 54, height: 54, borderColor: 'rgba(255,255,255,0.55)', borderStyle: 'solid', borderWidth: 0, ...style}} />
	);

	return (
		<AbsoluteFill style={{opacity: 0.85 * intro * fadeOut, pointerEvents: 'none'}}>
			{corner({left: 44, top: 44, borderLeftWidth: 4, borderTopWidth: 4})}
			{corner({right: 44, top: 44, borderRightWidth: 4, borderTopWidth: 4})}
			{corner({left: 44, bottom: 44, borderLeftWidth: 4, borderBottomWidth: 4})}
			{corner({right: 44, bottom: 44, borderRightWidth: 4, borderBottomWidth: 4})}

			<div style={{position: 'absolute', left: 80, top: 72, display: 'flex', alignItems: 'center', gap: 12, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: 'white', letterSpacing: 2}}>
				<div style={{width: 18, height: 18, borderRadius: 99, background: '#FF3B30', opacity: recOn ? 1 : 0.25, boxShadow: recOn ? '0 0 14px #FF3B30' : 'none'}} />
				REC
			</div>
			<div style={{position: 'absolute', right: 80, top: 72, fontFamily: MONO, fontWeight: 600, fontSize: 26, color: 'white', letterSpacing: 2}}>
				TC {tc}
			</div>

			{/* mini timeline */}
			<div style={{position: 'absolute', left, width, bottom: 96, fontFamily: MONO, fontSize: 22, color: 'rgba(255,255,255,0.8)', letterSpacing: 1, display: 'flex', justifyContent: 'space-between'}}>
				<span>{scene.label}</span>
				<span>105 BPM · 1080×1920</span>
			</div>
			<div style={{position: 'absolute', left, width, bottom: 70, height: 12}}>
				{SCENES.map((sc) => (
					<div
						key={sc.id}
						style={{
							position: 'absolute',
							left: (B(sc.start) / TOTAL_FRAMES) * width + 2,
							width: (B(sc.beats) / TOTAL_FRAMES) * width - 4,
							height: 12,
							borderRadius: 3,
							background: sc.color,
							opacity: f >= B(sc.start) ? 0.95 : 0.3,
						}}
					/>
				))}
				<div style={{position: 'absolute', left: (f / TOTAL_FRAMES) * width - 2, top: -8, width: 4, height: 28, background: 'white', borderRadius: 2, boxShadow: '0 0 10px white'}} />
			</div>
		</AbsoluteFill>
	);
};
