import React from 'react';
import {Composition} from 'remotion';
import {AfterHours} from './reels/AfterHours';
import {LightsOn} from './reels/LightsOn';
import {DURATION as D2} from './reels/lights-on.data';
import {DURATION as D1, FPS} from './reels/after-hours.data';

import {Catalogue} from './scenes/catalogue';

export const Root: React.FC = () => (
  <>
    <Composition id="after-hours" component={AfterHours} durationInFrames={D1} fps={FPS} width={1080} height={1920} />
    <Composition id="lights-on" component={LightsOn} durationInFrames={D2} fps={FPS} width={1080} height={1920} />
    <Catalogue />
  </>
);
