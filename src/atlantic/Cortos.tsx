import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from './Captions';
import {Ocean, Shockwave, WaveWipe} from './Ocean';
import {Flash, Header, Hook, IPScene, LogoReveal, Outro, Slam, Staff, Title} from './Scenes';
import {blockShadow, c, shake} from './theme';
import {SceneAt, useWordAt, VoiceProvider} from './timing';
import {buildWords, FPS, Line} from './timings';

const Voices: React.FC<{lines: Line[]}> = ({lines}) => (
  <>
    {lines.map((l) => (
      <Sequence key={l.id} from={Math.round(l.at * FPS)}>
        <Audio src={staticFile(`atlantic/voz/${l.id}.wav`)} />
      </Sequence>
    ))}
  </>
);

const Clip: React.FC<{name: string; from?: number}> = ({name, from = 0}) => (
  <OffthreadVideo src={staticFile(`atlantic/map/${name}.mp4`)} startFrom={from} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
);

const Shade: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.6) 100%)'}} />
);

// =========================================================== Corto (~17 s): arranca con el estadio
const CORTO_LINES: Line[] = [
  {id: 'c01_hook', at: 0.0, phrases: [
    {start: 0, end: 0.66, words: ['¿Fútbol...*']},
    {start: 0.77, end: 1.85, words: ['adentro', 'de', 'Minecraft?*']},
  ]},
  {id: '04_box', at: 2.05, phrases: [{start: 0, end: 1.29, words: ['¡BoxPvP*|6', 'Fútbol!*']}]},
  {id: '05_estadio', at: 3.4, phrases: [
    {start: 0.13, end: 1.43, words: ['Un', 'estadio*', 'mundialista*', 'entero,']},
    {start: 1.63, end: 2.94, words: ['convertido', 'en', 'BoxPvP.*|6']},
  ]},
  {id: '02_logo', at: 6.5, phrases: [
    {start: 0, end: 1.44, words: ['Esto', 'es', 'AtlanticPvP.*|10']},
    {start: 1.73, end: 2.65, words: ['Un', 'servidor*', 'nuevo,*']},
    {start: 2.91, end: 3.83, words: ['que', 'abre', 'muy', 'pronto.*']},
  ]},
  {id: 'c02_creadores', at: 10.45, phrases: [{start: 0, end: 1.55, words: ['De', 'los', 'creadores', 'de', 'SkylexMC.*|8']}]},
  {id: '07_ip', at: 12.15, phrases: [
    {start: 0, end: 0.85, words: ['Entrá', 'con', 'la', 'IP:*|4']},
    {start: 0.9, end: 2.61, words: ['atlanticpvp.club*|10']},
  ]},
  {id: '08_fin', at: 15.05, phrases: [{start: 0.15, end: 0.93, words: ['¡Te', 'esperamos!*']}]},
];
const CORTO_WORDS = buildWords(CORTO_LINES);
const CA = {hook: 0, box: 60, estadio: 100, logo: 190, creadores: 312, ip: 363, outro: 451, end: 530};
export const CORTO_FRAMES = CA.end;

const CortoHook: React.FC = () => {
  // Cuadro 0 nítido: "¿FÚTBOL" ya en pantalla, sin destello (las métricas mostraron un primer cuadro lavado).
  const frame = useCurrentFrame();
  const wordAt = useWordAt();
  const fMine = wordAt('Minecraft');
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: shake(frame, [fMine], 22)}}>
        <Clip name="b" />
      </AbsoluteFill>
      <Shade />
      <div style={{position: 'absolute', top: 230, width: '100%'}}>
        <Title size={210} color={c.gold} shadow={c.goldDark} style={{textShadow: blockShadow(c.goldDark, 13, 'rgba(0,0,0,0.6)')}}>
          ¿Fútbol
        </Title>
        <div style={{height: 14}} />
        <Slam at={fMine} from={2.4}>
          <Title size={120}>en Minecraft?</Title>
        </Slam>
      </div>
      <Flash hits={[fMine]} />
    </AbsoluteFill>
  );
};

const CortoBox: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: shake(frame, [0], 30)}}>
        <Clip name="a" from={96} />
      </AbsoluteFill>
      <Shade />
      <Slam at={0} from={2.6}>
        <Header />
      </Slam>
      <Shockwave at={0} color={c.gold} />
      <Flash hits={[0]} />
    </AbsoluteFill>
  );
};

const CortoEstadio: React.FC = () => {
  const wordAt = useWordAt();
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={60}>
        <Clip name="c" />
      </Sequence>
      <Sequence from={60}>
        <Clip name="a" from={30} />
      </Sequence>
      <Shade />
      <Header tag="ESTADIO MUNDIALISTA" tagAt={wordAt('estadio')} />
      <Flash hits={[0, 60]} />
    </AbsoluteFill>
  );
};

const span = <T extends Record<string, number>>(at: T, a: keyof T, b: keyof T) => ({from: at[a], durationInFrames: at[b] - at[a]});

export const AtlanticCorto: React.FC = () => (
  <VoiceProvider words={CORTO_WORDS}>
    <AbsoluteFill style={{background: c.deep}}>
      <Audio src={staticFile('atlantic/music-corto.wav')} volume={0.42} />
      <Voices lines={CORTO_LINES} />
      <Sequence from={CA.logo}>
        <Ocean />
      </Sequence>
      <Sequence {...span(CA, 'hook', 'box')}>
        <SceneAt at={CA.hook}>
          <CortoHook />
        </SceneAt>
      </Sequence>
      <Sequence {...span(CA, 'box', 'estadio')}>
        <SceneAt at={CA.box}>
          <CortoBox />
        </SceneAt>
      </Sequence>
      <Sequence {...span(CA, 'estadio', 'logo')}>
        <SceneAt at={CA.estadio}>
          <CortoEstadio />
        </SceneAt>
      </Sequence>
      <Sequence {...span(CA, 'logo', 'creadores')}>
        <SceneAt at={CA.logo}>
          <LogoReveal />
        </SceneAt>
      </Sequence>
      <Sequence {...span(CA, 'creadores', 'ip')}>
        <SceneAt at={CA.creadores}>
          <Hook />
        </SceneAt>
      </Sequence>
      <Sequence {...span(CA, 'ip', 'outro')}>
        <SceneAt at={CA.ip}>
          <IPScene />
        </SceneAt>
      </Sequence>
      <Sequence {...span(CA, 'outro', 'end')}>
        <SceneAt at={CA.outro}>
          <Outro extra="¿Con qué equipo jugás?" />
        </SceneAt>
      </Sequence>
      <Captions />
      <WaveWipe cover={CA.logo} />
    </AbsoluteFill>
  </VoiceProvider>
);

// =========================================================== Staff (~10 s)
const STAFF_LINES: Line[] = [
  {id: 's01_hook', at: 0.15, phrases: [{start: 0.13, end: 2.41, words: ['¿Querés', 'ser', 'parte', 'del', 'staff*', 'de', 'AtlanticPvP?*|10']}]},
  {id: 's02_staff', at: 2.6, phrases: [
    {start: 0.0, end: 2.69, words: ['Estamos', 'buscando', 'staff:*', 'mods,*', 'helpers*', 'y', 'builders.*']},
    {start: 2.91, end: 4.64, words: ['Mandá', 'tu', 'postulación*', 'en', 'nuestro', 'Discord.*']},
  ]},
  {id: '08_fin', at: 7.5, phrases: [{start: 0.15, end: 0.93, words: ['¡Te', 'esperamos!*']}]},
];
const STAFF_WORDS = buildWords(STAFF_LINES);
const SA = {staff: 0, outro: 226, end: 300};
export const STAFF_FRAMES = SA.end;

export const AtlanticStaff: React.FC = () => (
  <VoiceProvider words={STAFF_WORDS}>
    <AbsoluteFill style={{background: c.deep}}>
      <Audio src={staticFile('atlantic/music-staff.wav')} volume={0.42} />
      <Voices lines={STAFF_LINES} />
      <Ocean />
      <Sequence {...span(SA, 'staff', 'outro')}>
        <SceneAt at={SA.staff}>
          <Staff />
        </SceneAt>
      </Sequence>
      <Sequence {...span(SA, 'outro', 'end')}>
        <SceneAt at={SA.outro}>
          <Outro extra="¡Postulate ya!" />
        </SceneAt>
      </Sequence>
      <Captions />
    </AbsoluteFill>
  </VoiceProvider>
);
