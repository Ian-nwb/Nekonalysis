import { Composition, Still } from 'remotion';
import { Promo, PROMO_FRAMES } from './Promo';
import { Splash, SplashWide } from './Splash';

export const Root = () => (
  <>
    <Composition id="Promo" component={Promo} durationInFrames={PROMO_FRAMES} fps={30} width={1920} height={1080} />
    <Still id="Splash" component={Splash} width={1200} height={1200} />
    <Still id="SplashWide" component={SplashWide} width={1200} height={627} />
  </>
);
