import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from './Captions';
import {Ocean, WaveWipe} from './Ocean';
import {Estadio, Hook, IPScene, LogoReveal, ModeReveal, Outro, Staff} from './Scenes';
import {SceneAt, VoiceProvider} from './timing';
import {c, clamp, IP, pixelFont} from './theme';
import {FPS, LINES, WORDS} from './timings';

/** Inicio (cuadro global) de cada escena. */
const AT = {hook: 0, logo: 108, mode: 237, estadio: 390, staff: 504, ip: 669, outro: 742, end: 830};

export const ATLANTIC_FRAMES = AT.end;

/** IP fija arriba durante el staff. */
const IPBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const a = AT.staff + 6;
  const b = AT.ip - 4;
  if (frame < a || frame >= b) return null;
  const o = Math.min(interpolate(frame, [a, a + 8], [0, 1], clamp), interpolate(frame, [b - 7, b], [1, 0], clamp));
  return (
    <div style={{position: 'absolute', top: 70, width: '100%', display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{fontFamily: pixelFont, fontSize: 26, color: '#fff', padding: '14px 24px', background: 'rgba(2,8,21,0.75)', border: `3px solid ${c.cyan}`, borderRadius: 14, textShadow: '3px 3px 0 #06183a'}}>
        IP: {IP}
      </div>
    </div>
  );
};

const span = (a: keyof typeof AT, b: keyof typeof AT) => ({from: AT[a], durationInFrames: AT[b] - AT[a]});

export const AtlanticPromo: React.FC = () => (
  <VoiceProvider words={WORDS}>
  <AbsoluteFill style={{background: c.deep}}>
    <Audio src={staticFile('atlantic/music.wav')} volume={0.42} />
    {LINES.map((l) => (
      <Sequence key={l.id} from={Math.round(l.at * FPS)}>
        <Audio src={staticFile(`atlantic/voz/${l.id}.wav`)} volume={1} />
      </Sequence>
    ))}
    <Sequence from={AT.logo}>
      <Ocean />
    </Sequence>
    <Sequence {...span('hook', 'logo')}>
      <SceneAt at={AT.hook}>
        <Hook />
      </SceneAt>
    </Sequence>
    <Sequence {...span('logo', 'mode')}>
      <SceneAt at={AT.logo}>
        <LogoReveal />
      </SceneAt>
    </Sequence>
    <Sequence {...span('mode', 'estadio')}>
      <SceneAt at={AT.mode}>
        <ModeReveal />
      </SceneAt>
    </Sequence>
    <Sequence {...span('estadio', 'staff')}>
      <SceneAt at={AT.estadio}>
        <Estadio />
      </SceneAt>
    </Sequence>
    <Sequence {...span('staff', 'ip')}>
      <SceneAt at={AT.staff}>
        <Staff />
      </SceneAt>
    </Sequence>
    <Sequence {...span('ip', 'outro')}>
      <SceneAt at={AT.ip}>
        <IPScene />
      </SceneAt>
    </Sequence>
    <Sequence {...span('outro', 'end')}>
      <SceneAt at={AT.outro}>
        <Outro />
      </SceneAt>
    </Sequence>
    <IPBadge />
    <Captions />
    <WaveWipe cover={AT.logo} />
  </AbsoluteFill>
  </VoiceProvider>
);
