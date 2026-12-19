import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {bodyFont, c, IP, pixelFont, pop} from './theme';
import {useWords, VoiceProvider} from './timing';
import {buildWords, FPS, Line} from './timings';

// Video estilo "gameplay con voz": la grabación real del server, en vertical,
// con voz y subtítulos grandes de una palabra por vez (como el ejemplo).

const SRC = staticFile('atlantic/gameplay/futbox.mp4');
const LOGO = staticFile('atlantic/logo.png');

const LINES: Line[] = [
  {id: 'c01_hook', at: 0.0, phrases: [
    {start: 0, end: 0.66, words: ['¿Fútbol...*']},
    {start: 0.77, end: 1.85, words: ['adentro', 'de', 'Minecraft?*']},
  ]},
  {id: 'g01', at: 2.1, phrases: [
    {start: 0, end: 1.58, words: ['Así', 'es', 'el', 'nuevo', 'BoxPvP*|6', 'Fútbol*']},
    {start: 1.78, end: 3.2, words: ['de', 'AtlanticPvP.*|10']},
  ]},
  {id: 'g02', at: 5.55, phrases: [
    {start: 0, end: 1.12, words: ['Un', 'estadio*', 'mundialista,*']},
    {start: 1.38, end: 2.7, words: ['con', 'las', 'banderas*', 'de', 'cada', 'país.*']},
  ]},
  {id: 'g03', at: 8.85, phrases: [
    {start: 0.14, end: 1.36, words: ['Y', 'un', 'spawn*', 'con', 'tiendas,*']},
    {start: 1.59, end: 3.1, words: ['intercambios*', 'y', 'recompensas.*']},
  ]},
  {id: 'g04', at: 12.2, phrases: [{start: 0, end: 0.98, words: ['Abrimos', 'muy', 'pronto.*']}]},
  {id: '07_ip', at: 13.55, phrases: [
    {start: 0, end: 0.85, words: ['Entrá', 'con', 'la', 'IP:*|4']},
    {start: 0.9, end: 2.61, words: ['atlanticpvp.club*|10']},
  ]},
  {id: 'g05', at: 16.5, phrases: [
    {start: 0.14, end: 0.95, words: ['¿De', 'qué', 'país*', 'sos?*']},
    {start: 1.21, end: 1.71, words: ['Comentalo.*']},
  ]},
];
const WORDS = buildWords(LINES);

/** Tomas: desde/hasta (s, video final), inicio en la grabación (s), velocidad y centro del recorte (px, de 1280). */
type Cut = {from: number; to: number; src: number; rate: number; cx: [number, number]};
const CUTS: Cut[] = [
  {from: 0, to: 2.05, src: 18.4, rate: 0.6, cx: [860, 1100]}, // copa con la pelota
  {from: 2.05, to: 5.45, src: 4.4, rate: 1, cx: [640, 640]}, // vuela sobre la copa
  {from: 5.45, to: 8.75, src: 10.0, rate: 2, cx: [600, 640]}, // banderas: Francia → Portugal
  {from: 8.75, to: 9.85, src: 24.8, rate: 1.5, cx: [640, 640]}, // spawn
  {from: 9.85, to: 12.1, src: 28.3, rate: 1, cx: [620, 640]}, // intercambios
  {from: 12.1, to: 13.5, src: 33.0, rate: 1, cx: [640, 640]}, // la cancha
  {from: 13.5, to: 16.4, src: 35.6, rate: 1, cx: [640, 640]}, // dueño caminando
  {from: 16.4, to: 19.5, src: 1.2, rate: 0.75, cx: [660, 660]}, // tabla de países
];
export const FUTBOX_FRAMES = Math.round(19.5 * FPS);

const SCALE = 1920 / 720;

const Take: React.FC<{cut: Cut}> = ({cut}) => {
  const frame = useCurrentFrame();
  const len = Math.round((cut.to - cut.from) * FPS);
  const cx = interpolate(frame, [0, len], cut.cx, {extrapolateRight: 'clamp'});
  // golpe de zoom al cortar (sin destello) + leve acercamiento continuo
  const punch = cut.from === 0 ? 0 : interpolate(frame, [0, 7], [0.09, 0], {extrapolateRight: 'clamp'});
  const drift = interpolate(frame, [0, len], [1, 1.04]);
  const left = Math.min(0, Math.max(1080 - 1280 * SCALE, 540 - cx * SCALE));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${drift + punch})`}}>
        <OffthreadVideo
          src={SRC}
          startFrom={Math.round(cut.src * FPS)}
          playbackRate={cut.rate}
          muted
          style={{position: 'absolute', top: 0, left, width: 1280 * SCALE, height: 1920}}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Subtítulo grande de una palabra por vez, en el medio (como el ejemplo). */
const BigWord: React.FC = () => {
  const frame = useCurrentFrame();
  const words = useWords();
  const t = frame / FPS;
  const i = words.findIndex((w, k) => w.start <= t && (k === words.length - 1 || words[k + 1].start > t));
  if (i < 0) return null;
  const w = words[i];
  if (t > w.end + 0.45) return null;
  const f = frame - Math.round(w.start * FPS);
  // la primera palabra ya está completa en el cuadro 0 (primer cuadro nítido)
  const s = w.start < 0.01 ? 1 : spring({frame: f, fps: FPS, config: {damping: 11, stiffness: 260, mass: 0.5}});
  const long = w.text.length > 11;
  return (
    <div style={{position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <span
        style={{
          fontFamily: bodyFont,
          fontWeight: 900,
          fontSize: long ? 96 : 128,
          textTransform: 'uppercase',
          color: w.hi ? c.gold : '#fff',
          WebkitTextStroke: '14px #000',
          paintOrder: 'stroke fill',
          textShadow: '0 9px 0 rgba(0,0,0,0.9)',
          transform: `scale(${interpolate(s, [0, 1], [0.55, 1])}) rotate(${(1 - s) * -6}deg)`,
          display: 'inline-block',
          whiteSpace: 'nowrap',
        }}
      >
        {w.text}
      </span>
    </div>
  );
};

/** Marca chica arriba (logo + modo). */
const Brand: React.FC = () => {
  const frame = useCurrentFrame();
  const p = pop(frame, 0, FPS, 12);
  return (
    <div style={{position: 'absolute', top: 120, width: '100%', display: 'flex', justifyContent: 'center', transform: `translateY(${(1 - p) * -80}px)`, opacity: p}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '10px 30px 10px 14px', borderRadius: 999, background: 'rgba(4,16,38,0.78)', border: `4px solid ${c.gold}`}}>
        <Img src={LOGO} style={{width: 84, height: 84, objectFit: 'contain'}} />
        <span style={{fontFamily: "'Anton'", fontSize: 54, letterSpacing: 2, color: '#fff'}}>
          BOXPVP <span style={{color: c.gold}}>FÚTBOL</span>
        </span>
      </div>
    </div>
  );
};

/** IP fija arriba al final (como en el ejemplo). */
const IPBanner: React.FC = () => {
  const frame = useCurrentFrame();
  const p = pop(frame, 0, FPS, 10);
  return (
    <div style={{position: 'absolute', top: 120, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `scale(${p})`}}>
      <Img src={LOGO} style={{width: 220, height: 220, objectFit: 'contain', filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.6))'}} />
      <div style={{padding: '16px 34px', borderRadius: 20, background: 'rgba(0,0,0,0.72)', border: `5px solid ${c.gold}`, fontFamily: pixelFont, fontSize: 40, color: c.gold, textShadow: '4px 4px 0 #000'}}>
        IP: {IP.toUpperCase()}
      </div>
    </div>
  );
};

export const AtlanticFutbox: React.FC<{music?: boolean}> = ({music = true}) => (
  <VoiceProvider words={WORDS}>
    <AbsoluteFill style={{background: '#000'}}>
      {CUTS.map((cut) => (
        <Sequence key={cut.from} from={Math.round(cut.from * FPS)} durationInFrames={Math.round((cut.to - cut.from) * FPS)}>
          <Take cut={cut} />
        </Sequence>
      ))}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)'}} />
      <Sequence from={Math.round(2.05 * FPS)} durationInFrames={Math.round((13.5 - 2.05) * FPS)}>
        <Brand />
      </Sequence>
      <Sequence from={Math.round(13.5 * FPS)}>
        <IPBanner />
      </Sequence>
      <BigWord />
      {LINES.map((l) => (
        <Sequence key={l.id} from={Math.round(l.at * FPS)}>
          <Audio src={staticFile(`atlantic/voz/${l.id}.wav`)} />
        </Sequence>
      ))}
      <Audio src={staticFile(music ? 'atlantic/music-futbox.wav' : 'atlantic/sfx-futbox.wav')} volume={music ? 0.4 : 0.6} />
    </AbsoluteFill>
  </VoiceProvider>
);
