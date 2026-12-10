import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Ocean, WaveWipe} from './Ocean';
import {Hook, IPScene, LogoReveal, Outro, Owner, Staff} from './Scenes';
import {c, clamp, IP, pixelFont} from './theme';

// Cortes alineados a la música (120 BPM -> 1 compás = 60 cuadros).
const S = {
  hook: [0, 90],
  logo: [90, 210],
  owner: [210, 330],
  staff: [330, 510],
  ip: [510, 630],
  outro: [630, 750],
} as const;
export const ATLANTIC_FRAMES = 750;

/** IP fija arriba mientras no está la escena de la IP. */
const IPBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const visible = frame >= 214 && frame < 505;
  const o = Math.min(interpolate(frame, [214, 222], [0, 1], clamp), interpolate(frame, [498, 505], [1, 0], clamp));
  if (!visible) return null;
  return (
    <div style={{position: 'absolute', top: 96, width: '100%', display: 'flex', justifyContent: 'center', opacity: o}}>
      <div
        style={{
          fontFamily: pixelFont,
          fontSize: 28,
          color: '#fff',
          padding: '16px 26px',
          background: 'rgba(2,8,21,0.7)',
          border: `3px solid ${c.cyan}`,
          borderRadius: 14,
          textShadow: '3px 3px 0 #06183a',
        }}
      >
        IP: {IP}
      </div>
    </div>
  );
};

export const AtlanticPromo: React.FC = () => {
  const seq = (k: keyof typeof S) => ({from: S[k][0], durationInFrames: S[k][1] - S[k][0]});
  return (
    <AbsoluteFill style={{background: c.deep}}>
      <Audio src={staticFile('atlantic/music.wav')} />
      <Sequence from={90}>
        <Ocean />
      </Sequence>
      <Sequence {...seq('hook')}>
        <Hook />
      </Sequence>
      <Sequence {...seq('logo')}>
        <LogoReveal />
      </Sequence>
      <Sequence {...seq('owner')}>
        <Owner />
      </Sequence>
      <Sequence {...seq('staff')}>
        <Staff />
      </Sequence>
      <Sequence {...seq('ip')}>
        <IPScene />
      </Sequence>
      <Sequence {...seq('outro')}>
        <Outro />
      </Sequence>
      <IPBadge />
      <WaveWipe cover={90} />
    </AbsoluteFill>
  );
};
