import React from 'react';
import {Composition} from 'remotion';
import {RitmoDisco, TOTAL_FRAMES} from './RitmoDisco';
import {FPS} from './theme';
import {AtlanticPromo, ATLANTIC_FRAMES} from './atlantic/AtlanticPromo';
import {AtlanticCorto, AtlanticStaff, CORTO_FRAMES, STAFF_FRAMES} from './atlantic/Cortos';
import {AtlanticApertura, APERTURA_FRAMES} from './atlantic/Apertura';
import {AtlanticFutbox, FUTBOX_FRAMES} from './atlantic/Futbox';
import {AtlanticEstadio, AtlanticPaises, ESTADIO_FRAMES, PAISES_FRAMES} from './atlantic/Cortos2';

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
  <Composition id="AtlanticCorto" component={AtlanticCorto} durationInFrames={CORTO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="AtlanticStaff" component={AtlanticStaff} durationInFrames={STAFF_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="AtlanticEstadio" component={AtlanticEstadio} durationInFrames={ESTADIO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="AtlanticPaises" component={AtlanticPaises} durationInFrames={PAISES_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="AtlanticApertura" component={AtlanticApertura} durationInFrames={APERTURA_FRAMES} fps={30} width={1080} height={1920} defaultProps={{music: true}} />
  <Composition id="AtlanticAperturaSinMusica" component={AtlanticApertura} durationInFrames={APERTURA_FRAMES} fps={30} width={1080} height={1920} defaultProps={{music: false}} />
  <Composition id="AtlanticFutbox" component={AtlanticFutbox} durationInFrames={FUTBOX_FRAMES} fps={30} width={1080} height={1920} defaultProps={{music: true}} />
  <Composition id="AtlanticFutboxSinMusica" component={AtlanticFutbox} durationInFrames={FUTBOX_FRAMES} fps={30} width={1080} height={1920} defaultProps={{music: false}} />
  </>
);
