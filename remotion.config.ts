import {Config} from '@remotion/cli/config';

Config.setEntryPoint('video/index.ts');
Config.setVideoImageFormat('png');
Config.setChromiumOpenGlRenderer(process.env.REMOTION_GL === 'swangle' ? 'swangle' : 'angle');
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
Config.setDelayRenderTimeoutInMilliseconds(240_000);
