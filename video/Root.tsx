import React from 'react';
import {Composition} from 'remotion';
import {AfterHours} from './reels/AfterHours';
import {LightsOn} from './reels/LightsOn';
import {DURATION as D2} from './reels/lights-on.data';
import {DURATION as D1, FPS} from './reels/after-hours.data';

import {Daily, type DailyProps, sample} from './daily/Daily';
import {totalSeconds} from './daily/spec';
import {Story, type StoryProps as ExplainProps} from './explain/Story';
import {fourQuestions} from './explain/films';
import {seconds} from './explain/spec';
import {Catalogue} from './scenes/catalogue';

export const Root: React.FC = () => (
  <>
    <Composition id="after-hours" component={AfterHours} durationInFrames={D1} fps={FPS} width={1080} height={1920} />
    <Composition id="lights-on" component={LightsOn} durationInFrames={D2} fps={FPS} width={1080} height={1920} />
    <Composition id="daily" component={Daily} defaultProps={{reel: sample} as DailyProps} durationInFrames={600} fps={FPS} width={1080} height={1920} calculateMetadata={({props}) => ({durationInFrames: Math.round(totalSeconds(props.reel) * FPS)})} />
    <Composition id="explain" component={Story} defaultProps={{film: fourQuestions} as ExplainProps} durationInFrames={600} fps={FPS} width={1080} height={1920} calculateMetadata={({props}) => ({durationInFrames: Math.round(seconds(props.film) * FPS)})} />
    <Catalogue />
  </>
);
