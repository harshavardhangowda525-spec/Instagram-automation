import {staticFile} from 'remotion';

const EXT = 'U+0100-02BA,U+1E00-1E9F,U+20A0-20C0,U+2113';
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212';
let p: Promise<void> | null = null;
/** Loads the brand fonts once per tab. Files are local; nothing is fetched from the web. */
export const fontsReady = () =>
  (p ??= Promise.all([
    ['Jakarta', 'plus-jakarta-sans-latin-wght-normal', '200 800', LATIN], ['Jakarta', 'plus-jakarta-sans-latin-ext-wght-normal', '200 800', EXT],
    ['Jakarta', 'noto-sans-kannada-kannada-800-normal', '200 800', 'U+0C80-0CFF'], ['Jakarta', 'noto-sans-devanagari-devanagari-800-normal', '200 800', 'U+0900-097F'],
    ['Instrument', 'instrument-serif-latin-400-italic', '400', LATIN], ['Anton', 'anton-latin-400-normal', '400', LATIN], ['Anton', 'anton-latin-ext-400-normal', '400', EXT],
  ].map(async ([family, file, weight, unicodeRange]) => {
    const f = new FontFace(family, `url(${staticFile(`fonts/${file}.woff2`)}) format('woff2')`, {weight, unicodeRange});
    document.fonts.add(await f.load());
  })).then(() => undefined));
