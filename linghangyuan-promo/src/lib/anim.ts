import {Easing, interpolate, spring, type SpringConfig} from 'remotion';

export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const LINEAR = (t: number) => t;

export const lerp = (
	f: number,
	input: number[],
	output: number[],
	easing: (t: number) => number = EASE_OUT,
) =>
	interpolate(f, input, output, {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing,
	});

export const sp = (
	f: number,
	fps: number,
	start = 0,
	config: Partial<SpringConfig> = {},
) =>
	spring({
		frame: f - start,
		fps,
		config: {damping: 14, stiffness: 170, mass: 0.7, ...config},
	});

export const pad2 = (n: number) => String(n).padStart(2, '0');
