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
import {PromoFilm, type PromoProps} from './promo/Promo';
import {twoMenus} from './promo/films';
import {promoSeconds} from './promo/spec';
import {Night} from './night/Night';
import {T as NIGHT} from './night/times';
import {Tale, type TaleProps} from './tale/Tale';
import {sameSix} from './tale/days/2026-12-30';
import {cues} from './tale/spec';
import {Catalogue} from './scenes/catalogue';

export const Root: React.FC = () => (
  <>
    <Composition id="after-hours" component={AfterHours} durationInFrames={D1} fps={FPS} width={1080} height={1920} />
    <Composition id="lights-on" component={LightsOn} durationInFrames={D2} fps={FPS} width={1080} height={1920} />
    <Composition id="daily" component={Daily} defaultProps={{reel: sample} as DailyProps} durationInFrames={600} fps={FPS} width={1080} height={1920} calculateMetadata={({props}) => ({durationInFrames: Math.round(totalSeconds(props.reel) * FPS)})} />
    <Composition id="explain" component={Story} defaultProps={{film: fourQuestions} as ExplainProps} durationInFrames={600} fps={FPS} width={1080} height={1920} calculateMetadata={({props}) => ({durationInFrames: Math.round(seconds(props.film) * FPS)})} />
    <Composition id="promo" component={PromoFilm} defaultProps={{film: twoMenus} as PromoProps} durationInFrames={540} fps={FPS} width={1080} height={1920} calculateMetadata={({props}) => ({durationInFrames: Math.round(promoSeconds(props.film) * FPS)})} />
    <Composition id="night" component={Night} defaultProps={{} as {sound?: string}} durationInFrames={Math.round(NIGHT.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="night-blur" component={Night} defaultProps={{} as {sound?: string}} durationInFrames={Math.round(NIGHT.total * 150)} fps={150} width={1080} height={1920} />
    {[30, 150].map((f) => <Composition key={f} id={f === 30 ? 'tale' : 'tale-blur'} component={Tale} defaultProps={{film: sameSix, voice: []} as TaleProps} durationInFrames={600} fps={f} width={1080} height={1920} calculateMetadata={({props}) => ({durationInFrames: props.voice.length ? Math.round(cues(props.film, props.voice).total * f) : 600})} />)}
    <Catalogue />
  </>
);
