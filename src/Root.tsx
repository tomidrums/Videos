import React from 'react';
import {Composition} from 'remotion';
import {RitmoDisco, TOTAL_FRAMES} from './RitmoDisco';
import {FPS} from './theme';
import {AtlanticPromo, ATLANTIC_FRAMES} from './atlantic/AtlanticPromo';

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="RitmoDisco"
    component={RitmoDisco}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={1080}
    height={1920}
  />
  <Composition
    id="AtlanticPvP"
    component={AtlanticPromo}
    durationInFrames={ATLANTIC_FRAMES}
    fps={30}
    width={1080}
    height={1920}
  />
  </>
);
