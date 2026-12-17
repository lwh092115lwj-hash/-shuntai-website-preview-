import React from 'react';
import {Composition} from 'remotion';
import {Promo} from './Promo';
import {TOTAL_FRAMES} from './lib/timing';

export const RemotionRoot: React.FC = () => {
	return (
		<Composition
			id="LinghangyuanPromo"
			component={Promo}
			durationInFrames={TOTAL_FRAMES}
			fps={30}
			width={1080}
			height={1920}
			defaultProps={{applicantName: '一位剪辑师'}}
		/>
	);
};
