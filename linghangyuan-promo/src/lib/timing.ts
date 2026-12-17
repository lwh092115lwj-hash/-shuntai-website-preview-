// Music: "Super Power Pop Rock" — Kara Square, 105 BPM. The bed is pre-cut so
// that frame 0 lands on a downbeat; every cut in the film sits on this grid.
export const FPS = 30;
export const BPM = 105;
export const BEAT = (FPS * 60) / BPM; // 17.142857 frames
export const B = (beats: number) => Math.round(beats * BEAT);

export const SCENES = [
	{id: 'hook', label: 'SC01 · 开场', start: 0, beats: 12, color: '#8892B0'},
	{id: 'reveal', label: 'SC02 · 品牌', start: 12, beats: 8, color: '#46E0FF'},
	{id: 'route', label: 'SC03 · 航线', start: 20, beats: 8, color: '#2FB6FF'},
	{id: 'salmon', label: 'SC04 · 龙羊峡', start: 28, beats: 12, color: '#FF6A3D'},
	{id: 'wine', label: 'SC05 · 黄关', start: 40, beats: 12, color: '#E9B65A'},
	{id: 'xiang', label: 'SC06 · 香香', start: 52, beats: 12, color: '#E53935'},
	{id: 'wall', label: 'SC07 · 作品墙', start: 64, beats: 8, color: '#9B7BFF'},
	{id: 'outro', label: 'SC08 · 收尾', start: 72, beats: 8, color: '#46E0FF'},
	{id: 'board', label: 'SC09 · 登机', start: 80, beats: 12, color: '#FF5A1F'},
] as const;

export const TOTAL_BEATS = 92;
export const TOTAL_FRAMES = B(TOTAL_BEATS);
