// Music: "Des Musiques Différentes" — RudySeb, 126 BPM. The bed starts on the
// bar line of the breakdown, so bar 4 is the drop.
export const FPS = 30;
export const BPM = 126;
export const BEAT = (FPS * 60) / BPM; // 14.2857 frames
export const Bt = (beats: number) => Math.round(beats * BEAT);
export const Bar = (bars: number) => Bt(bars * 4);
export const WIPE = 10; // sheet-change wipe, frames

export const SHEETS = [
	{id: 'hook', title: '封面', bar: 0, bars: 4},
	{id: 'front', title: '主视图', bar: 4, bars: 4},
	{id: 'specs', title: '性能参数', bar: 8, bars: 4},
	{id: 'medal', title: '实测报告', bar: 12, bars: 3},
	{id: 'edit', title: '剪辑作品', bar: 15, bars: 3},
	{id: 'intern', title: '实习记录', bar: 18, bars: 3},
	{id: 'why', title: '设计说明', bar: 21, bars: 3},
	{id: 'end', title: '审核栏', bar: 24, bars: 3},
] as const;

export const INTRO_BARS = 27;
export const INTRO_FRAMES = Bar(INTRO_BARS);
