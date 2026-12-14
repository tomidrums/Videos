import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from './Captions';
import {EndCard} from './Cortos2';
import {Ocean, Shockwave, SpinRays} from './Ocean';
import {Flash, Slam, Staff, Title} from './Scenes';
import {blockShadow, c, clamp, pop, shake} from './theme';
import {SceneAt, useWordAt, VoiceProvider} from './timing';
import {buildWords, FPS, Line} from './timings';

// "Falta poco para la apertura" + "Se busca staff" (~10.6 s).
// Dos salidas: con música original (music-apertura.wav) o solo voz + efectos (sfx-apertura.wav)
// para agregar un sonido de TikTok (p. ej. "Bloody Mary") desde la app.

const LOGO = staticFile('atlantic/logo.png');

const LINES: Line[] = [
  {id: 'a01', at: 0.1, phrases: [
    {start: 0.15, end: 1.3, words: ['Falta*', 'muy', 'poco...*']},
    {start: 1.4, end: 2.87, words: ['para', 'la', 'apertura*', 'de', 'AtlanticPvP.*|10']},
  ]},
  {id: 's02_staff', at: 3.1, phrases: [
    {start: 0.0, end: 2.69, words: ['Estamos', 'buscando', 'staff:*', 'mods,*', 'helpers*', 'y', 'builders.*']},
    {start: 2.91, end: 4.64, words: ['Mandá', 'tu', 'postulación*', 'en', 'nuestro', 'Discord.*']},
  ]},
  {id: 'a02', at: 8.0, phrases: [{start: 0.14, end: 0.64, words: ['¿Te', 'sumás?*']}]},
];
const WORDS = buildWords(LINES);
const AT = {falta: 0, logo: 46, staff: 93, fin: 238, end: 325};
export const APERTURA_FRAMES = AT.end;

const Falta: React.FC = () => {
  const frame = useCurrentFrame();
  const wordAt = useWordAt();
  const fPoco = wordAt('poco');
  const pulse = 0.5 + 0.5 * Math.sin(frame / 3);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `${shake(frame, [fPoco], 26)} scale(${interpolate(frame, [0, 46], [1.08, 1])})`}}>
        <OffthreadVideo src={staticFile('atlantic/map/a.mp4')} startFrom={90} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {/* clima oscuro y rojizo */}
      <AbsoluteFill style={{background: 'rgba(40,0,6,0.55)', mixBlendMode: 'multiply'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 30%, rgba(10,0,2,${0.75 + pulse * 0.1}) 100%)`}} />
      <div style={{position: 'absolute', top: 520, width: '100%'}}>
        {/* cuadro 0: "FALTA" ya visible */}
        <Title size={230} color="#fff" shadow="#3a0008" style={{textShadow: blockShadow('#3a0008', 14, 'rgba(255,40,60,0.5)')}}>
          Falta
        </Title>
        <div style={{height: 10}} />
        <Slam at={fPoco} from={3}>
          <Title size={250} color="#ff3448" shadow="#3a0008" style={{textShadow: blockShadow('#3a0008', 14, 'rgba(255,40,60,0.8)')}}>
            poco...
          </Title>
        </Slam>
      </div>
      <Flash hits={[fPoco]} color="#ff2a3c" />
    </AbsoluteFill>
  );
};

const Logo: React.FC = () => {
  const frame = useCurrentFrame();
  const p = pop(frame, 0, 30, 9);
  const pill = pop(frame, 14, 30, 11);
  return (
    <AbsoluteFill>
      <Ocean />
      <AbsoluteFill style={{transform: shake(frame, [0], 30)}}>
        <div style={{position: 'absolute', left: 540, top: 760}}>
          <SpinRays color="rgba(140,215,255,0.55)" size={1800} opacity={interpolate(frame, [0, 8], [0, 0.7], clamp)} />
        </div>
        <div style={{position: 'absolute', left: 115, top: 330, width: 850, height: 850, transform: `scale(${interpolate(p, [0, 1], [2.4, 1])})`}}>
          <Img src={LOGO} style={{width: '100%', height: '100%', filter: 'drop-shadow(0 30px 40px rgba(0,0,0,0.7))'}} />
        </div>
        <div style={{position: 'absolute', top: 1220, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${pill})`}}>
          <div style={{padding: '16px 46px', borderRadius: 999, background: c.gold, border: '6px solid #fff', fontFamily: "'Anton'", fontSize: 74, color: '#3a2306', letterSpacing: 2, boxShadow: '0 0 40px rgba(246,196,83,0.7)'}}>
            APERTURA MUY PRONTO
          </div>
        </div>
      </AbsoluteFill>
      <Shockwave at={0} />
      <Flash hits={[0]} />
    </AbsoluteFill>
  );
};

const span = (a: keyof typeof AT, b: keyof typeof AT) => ({from: AT[a], durationInFrames: AT[b] - AT[a]});

export const AtlanticApertura: React.FC<{music?: boolean}> = ({music = true}) => (
  <VoiceProvider words={WORDS}>
    <AbsoluteFill style={{background: c.deep}}>
      <Audio src={staticFile(music ? 'atlantic/music-apertura.wav' : 'atlantic/sfx-apertura.wav')} volume={music ? 0.42 : 0.6} />
      {LINES.map((l) => (
        <Sequence key={l.id} from={Math.round(l.at * FPS)}>
          <Audio src={staticFile(`atlantic/voz/${l.id}.wav`)} />
        </Sequence>
      ))}
      <Sequence {...span('falta', 'logo')}>
        <SceneAt at={AT.falta}>
          <Falta />
        </SceneAt>
      </Sequence>
      <Sequence {...span('logo', 'staff')}>
        <Logo />
      </Sequence>
      <Sequence {...span('staff', 'fin')}>
        <Ocean />
        <SceneAt at={AT.staff}>
          <Staff />
        </SceneAt>
      </Sequence>
      <Sequence {...span('fin', 'end')}>
        <EndCard question="¿Te sumás?" sub="Postulate en el Discord" />
      </Sequence>
      <Captions />
    </AbsoluteFill>
  </VoiceProvider>
);
