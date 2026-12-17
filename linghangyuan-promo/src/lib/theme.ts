import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

const EMOJI = '"Noto Color Emoji"';
export const SANS = `NotoSansSC, ${EMOJI}, sans-serif`;
export const BRUSH = `MaShanZheng, NotoSansSC, ${EMOJI}, serif`;
export const FUN = `ZCOOLKuaiLe, NotoSansSC, ${EMOJI}, sans-serif`;
export const DISPLAY = `ZCOOLQingKeHuangYou, NotoSansSC, ${EMOJI}, sans-serif`;
export const MONO = `JetBrainsMono, NotoSansSC, monospace`;
export const NUM = `Anton, NotoSansSC, sans-serif`;
export const SERIF = `NotoSerifSC, NotoSansSC, ${EMOJI}, serif`;

loadFont({family: 'NotoSansSC', url: staticFile('fonts/NotoSansSC.ttf'), weight: '100 900'});
loadFont({family: 'MaShanZheng', url: staticFile('fonts/MaShanZheng.ttf')});
loadFont({family: 'ZCOOLKuaiLe', url: staticFile('fonts/ZCOOLKuaiLe.ttf')});
loadFont({family: 'ZCOOLQingKeHuangYou', url: staticFile('fonts/ZCOOLQingKeHuangYou.ttf')});
loadFont({family: 'JetBrainsMono', url: staticFile('fonts/JetBrainsMono.ttf'), weight: '100 800'});
loadFont({family: 'Anton', url: staticFile('fonts/Anton.ttf')});
loadFont({family: 'NotoSerifSC', url: staticFile('fonts/NotoSerifSC.ttf'), weight: '200 900'});

export const C = {
	navy: '#050A18',
	navy2: '#0B1530',
	cyan: '#46E0FF',
	orange: '#FF5A1F',
	white: '#FFFFFF',
	mute: '#8EA2C8',
	yellow: '#FFD84D',
};
