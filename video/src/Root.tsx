import { Composition } from 'remotion';
import { HomeCard, PLACE_IDS, PlaceCard, RoomCard } from './Page';
import { LENGTH, Sound, Trailer } from './Trailer';

const size = { fps: 30, width: 1920, height: 1080, durationInFrames: LENGTH };
export const Root = () => (
  <>
    <Composition id="Trailer" component={Trailer} {...size} />
    {/* the trailer without sound, and the sound on its own */}
    <Composition id="Silent" component={Trailer} defaultProps={{ silent: true }} {...size} />
    <Composition id="Sound" component={Sound} {...size} />
    {/* still pictures for the download page */}
    <Composition id="Places" component={PlaceCard} fps={30} width={880} height={550} durationInFrames={PLACE_IDS.length} />
    <Composition id="Rooms" component={RoomCard} fps={30} width={824} height={1120} durationInFrames={5} />
    <Composition id="Home" component={HomeCard} fps={30} width={1920} height={1080} durationInFrames={1} />
  </>
);
