import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from './Captions';
import {Ocean, WaveWipe} from './Ocean';
import {AT, Estadio, Hook, IPScene, LogoReveal, ModeReveal, Outro, Staff} from './Scenes';
import {c, clamp, IP, pixelFont} from './theme';
import {FPS, LINES} from './timings';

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
      <Hook />
    </Sequence>
    <Sequence {...span('logo', 'mode')}>
      <LogoReveal />
    </Sequence>
    <Sequence {...span('mode', 'estadio')}>
      <ModeReveal />
    </Sequence>
    <Sequence {...span('estadio', 'staff')}>
      <Estadio />
    </Sequence>
    <Sequence {...span('staff', 'ip')}>
      <Staff />
    </Sequence>
    <Sequence {...span('ip', 'outro')}>
      <IPScene />
    </Sequence>
    <Sequence {...span('outro', 'end')}>
      <Outro />
    </Sequence>
    <IPBadge />
    <Captions />
    <WaveWipe cover={AT.logo} />
  </AbsoluteFill>
);
