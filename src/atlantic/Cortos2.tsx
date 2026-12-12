import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from './Captions';
import {Ocean, Shockwave, SpinRays} from './Ocean';
import {DiscordMark, Flash, Header, Title} from './Scenes';
import {blockShadow, bodyFont, c, DISCORD, IP, pixelFont, pop, shake} from './theme';
import {SceneAt, useWordAt, VoiceProvider} from './timing';
import {buildWords, FPS, Line} from './timings';

// Aprendizajes de las métricas: primer cuadro nítido y con texto ya en pantalla (sin destello),
// lo visual primero, 10-14 s, y cierre con una pregunta para que comenten.

const LOGO = staticFile('atlantic/logo.png');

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
  <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 68%, rgba(0,0,0,0.6) 100%)'}} />
);

/** Etiqueta grande que entra con rebote. */
const Pill: React.FC<{text: string; bg: string; fg?: string; top?: number; size?: number; at?: number}> = ({text, bg, fg = '#fff', top = 300, size = 96, at = 0}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const p = pop(frame, at, 30, 11);
  return (
    <div style={{position: 'absolute', top, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          transform: `scale(${p}) rotate(${(1 - p) * -8}deg)`,
          padding: '14px 44px',
          borderRadius: 22,
          background: bg,
          border: '6px solid #fff',
          boxShadow: '0 12px 0 rgba(0,0,0,0.45), 0 0 40px rgba(0,0,0,0.4)',
          fontFamily: "'Anton'",
          fontSize: size,
          letterSpacing: 3,
          color: fg,
          textShadow: fg === '#fff' ? '4px 4px 0 rgba(0,0,0,0.45)' : undefined,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Toma del mapa con temblor y destello al cortar (nunca en el cuadro 0 del video). */
const Shot: React.FC<{name: string; from?: number; hit?: boolean; children?: React.ReactNode}> = ({name, from = 0, hit = true, children}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: hit ? shake(frame, [0], 16) : undefined}}>
        <Clip name={name} from={from} />
      </AbsoluteFill>
      <Shade />
      {children}
      {hit && <Flash hits={[0]} />}
    </AbsoluteFill>
  );
};

/** Cierre: logo, pregunta grande, IP y Discord. */
const EndCard: React.FC<{question: string; sub?: string}> = ({question, sub}) => {
  const frame = useCurrentFrame();
  const fin = pop(frame, 0, 30, 9);
  const card = pop(frame, 10, 30, 11);
  const bob = Math.sin(frame / 10) * 8;
  return (
    <AbsoluteFill>
      <Ocean />
      <AbsoluteFill style={{transform: shake(frame, [0], 22)}}>
        <div style={{position: 'absolute', left: 540, top: 470}}>
          <SpinRays color="rgba(246,196,83,0.5)" size={1400} opacity={0.6} />
        </div>
        <div style={{position: 'absolute', left: 290, top: 190 + bob, width: 500, height: 500, transform: `scale(${fin})`}}>
          <Img src={LOGO} style={{width: '100%', height: '100%', filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.7))'}} />
        </div>
        <div style={{position: 'absolute', top: 740, width: '100%', transform: `scale(${fin})`}}>
          <Title size={128} color={c.gold} shadow={c.goldDark} style={{textShadow: blockShadow(c.goldDark, 11, 'rgba(246,196,83,0.6)')}}>
            {question}
          </Title>
          {sub && (
            <div style={{marginTop: 18}}>
              <Title size={62} color={c.cyan}>
                {sub}
              </Title>
            </div>
          )}
        </div>
        <div style={{position: 'absolute', top: 1090, width: '100%', textAlign: 'center', transform: `scale(${card})`}}>
          <div style={{fontFamily: pixelFont, fontSize: 40, color: '#fff', textShadow: '4px 4px 0 #06183a'}}>IP: {IP}</div>
          <div
            style={{
              margin: '30px auto 0',
              width: 820,
              padding: '22px 0',
              borderRadius: 28,
              background: `linear-gradient(180deg, #6f7bff, ${c.discord})`,
              border: '5px solid #fff',
              boxShadow: '0 0 50px rgba(88,101,242,0.9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 20,
            }}
          >
            <DiscordMark size={76} />
            <div style={{fontFamily: bodyFont, fontWeight: 900, fontSize: 50, color: '#fff'}}>{DISCORD}</div>
          </div>
        </div>
      </AbsoluteFill>
      <Shockwave at={0} color={c.gold} />
      <Flash hits={[0]} />
    </AbsoluteFill>
  );
};

const span = <T extends Record<string, number>>(at: T, a: keyof T, b: keyof T) => ({from: at[a], durationInFrames: at[b] - at[a]});

// =========================================================== "Estadio del Mundial en Minecraft" (~14 s)
const ESTADIO_LINES: Line[] = [
  {id: 't01', at: 0.0, phrases: [{start: 0.11, end: 2.25, words: ['Hicimos', 'un', 'estadio*', 'del', 'Mundial*', 'adentro', 'de', 'Minecraft.*']}]},
  {id: 't02', at: 2.5, phrases: [{start: 0.14, end: 1.56, words: ['Con', 'la', 'copa*', 'gigante*', 'en', 'el', 'centro,']}]},
  {id: 't03', at: 4.15, phrases: [{start: 0, end: 1.24, words: ['tribunas*', 'llenas', 'de', 'hinchas,*']}]},
  {id: 't04', at: 5.45, phrases: [
    {start: 0.13, end: 1.02, words: ['y', 'cuatro', 'esquinas:*']},
    {start: 1.34, end: 1.65, words: ['oro,*']},
    {start: 1.79, end: 2.23, words: ['hierro,*']},
    {start: 2.35, end: 3.38, words: ['obsidiana*', 'y', 'diamante.*']},
  ]},
  {id: 't05', at: 9.2, phrases: [
    {start: 0.11, end: 2.69, words: ['Es', 'el', 'BoxPvP*|6', 'Fútbol*', 'de', 'AtlanticPvP.*|10']},
    {start: 2.91, end: 3.76, words: ['¿Qué', 'le', 'agregarías?*']},
  ]},
];
const ESTADIO_WORDS = buildWords(ESTADIO_LINES);
const EA = {hook: 0, copa: 75, tribunas: 125, esquinas: 165, oro: 204, hierro: 217, obsidiana: 234, diamante: 252, box: 275, fin: 363, end: 425};
export const ESTADIO_FRAMES = EA.end;

const EstadioHook: React.FC = () => (
  // Cuadro 0: texto ya en pantalla, sin destello ni animación de entrada.
  <Shot name="ta" hit={false}>
    <div style={{position: 'absolute', top: 230, width: '100%'}}>
      <Title size={118}>Un estadio del</Title>
      <div style={{height: 10}} />
      <Title size={200} color={c.gold} shadow={c.goldDark} style={{textShadow: blockShadow(c.goldDark, 12, 'rgba(0,0,0,0.6)')}}>
        Mundial
      </Title>
      <div style={{height: 10}} />
      <Title size={110} color={c.cyan}>
        en Minecraft
      </Title>
    </div>
  </Shot>
);

const Corner: React.FC<{name: string; label: string; bg: string; fg?: string}> = ({name, label, bg, fg}) => (
  <Shot name={name}>
    <Pill text={label} bg={bg} fg={fg} top={330} size={120} />
  </Shot>
);

const EstadioBox: React.FC = () => {
  const wordAt = useWordAt();
  return (
    <Shot name="a" from={40}>
      <Header tag="ATLANTIC PVP" tagAt={wordAt('AtlanticPvP')} />
    </Shot>
  );
};

export const AtlanticEstadio: React.FC = () => (
  <VoiceProvider words={ESTADIO_WORDS}>
    <AbsoluteFill style={{background: c.deep}}>
      <Audio src={staticFile('atlantic/music-estadio.wav')} volume={0.42} />
      <Voices lines={ESTADIO_LINES} />
      <Sequence {...span(EA, 'hook', 'copa')}>
        <EstadioHook />
      </Sequence>
      <Sequence {...span(EA, 'copa', 'tribunas')}>
        <Shot name="tb">
          <Pill text="LA COPA GIGANTE" bg={c.gold} fg="#3a2306" top={300} size={88} />
        </Shot>
      </Sequence>
      <Sequence {...span(EA, 'tribunas', 'esquinas')}>
        <Shot name="tc" from={10}>
          <Pill text="TRIBUNAS LLENAS" bg="#1f8bd6" top={300} size={88} />
        </Shot>
      </Sequence>
      <Sequence {...span(EA, 'esquinas', 'oro')}>
        <Shot name="a" from={100}>
          <Pill text="4 ESQUINAS" bg="#111" top={300} size={110} />
        </Shot>
      </Sequence>
      <Sequence {...span(EA, 'oro', 'hierro')}>
        <Corner name="tg" label="ORO" bg="#f6c453" fg="#3a2306" />
      </Sequence>
      <Sequence {...span(EA, 'hierro', 'obsidiana')}>
        <Corner name="ti" label="HIERRO" bg="#d8d8d8" fg="#222" />
      </Sequence>
      <Sequence {...span(EA, 'obsidiana', 'diamante')}>
        <Corner name="to" label="OBSIDIANA" bg="#3b1e63" />
      </Sequence>
      <Sequence {...span(EA, 'diamante', 'box')}>
        <Corner name="td" label="DIAMANTE" bg="#2fd3e0" fg="#04202b" />
      </Sequence>
      <Sequence {...span(EA, 'box', 'fin')}>
        <SceneAt at={EA.box}>
          <EstadioBox />
        </SceneAt>
      </Sequence>
      <Sequence {...span(EA, 'fin', 'end')}>
        <EndCard question="¿Qué le agregarías?" sub="Comentalo" />
      </Sequence>
      <Captions />
    </AbsoluteFill>
  </VoiceProvider>
);

// =========================================================== "¿Qué selección gana?" (~10 s)
const PAISES_LINES: Line[] = [
  {id: 'p01', at: 0.0, phrases: [{start: 0.12, end: 1.84, words: ['¿Qué', 'selección*', 'gana', 'el', 'Mundial*', 'en', 'Minecraft?*']}]},
  {id: 'p02', at: 2.2, phrases: [
    {start: 0.13, end: 0.72, words: ['Argentina,*']},
    {start: 0.99, end: 1.49, words: ['España,*']},
    {start: 1.73, end: 2.22, words: ['Italia,*']},
    {start: 2.44, end: 2.93, words: ['Brasil...*']},
  ]},
  {id: 'p03', at: 5.35, phrases: [{start: 0.1, end: 4.2, words: ['Comentá*', 'la', 'tuya,*', 'y', 'vení', 'a', 'defenderla*', 'en', 'el', 'BoxPvP*|6', 'Fútbol*', 'de', 'AtlanticPvP.*|10']}]},
];
const PAISES_WORDS = buildWords(PAISES_LINES);
const PA = {hook: 0, arg: 70, esp: 96, ita: 118, bra: 139, fin: 160, end: 300};
export const PAISES_FRAMES = PA.end;

const PaisesHook: React.FC = () => (
  <Shot name="pa" hit={false}>
    <div style={{position: 'absolute', top: 230, width: '100%'}}>
      <Title size={110}>¿Qué selección</Title>
      <div style={{height: 10}} />
      <Title size={190} color={c.gold} shadow={c.goldDark} style={{textShadow: blockShadow(c.goldDark, 12, 'rgba(0,0,0,0.6)')}}>
        gana?
      </Title>
    </div>
  </Shot>
);

export const AtlanticPaises: React.FC = () => (
  <VoiceProvider words={PAISES_WORDS}>
    <AbsoluteFill style={{background: c.deep}}>
      <Audio src={staticFile('atlantic/music-paises.wav')} volume={0.42} />
      <Voices lines={PAISES_LINES} />
      <Sequence {...span(PA, 'hook', 'arg')}>
        <PaisesHook />
      </Sequence>
      <Sequence {...span(PA, 'arg', 'esp')}>
        <Shot name="pb">
          <Pill text="ARGENTINA" bg="#6cb4ee" top={300} size={120} />
        </Shot>
      </Sequence>
      <Sequence {...span(PA, 'esp', 'ita')}>
        <Shot name="pc">
          <Pill text="ESPAÑA" bg="#c60b1e" fg="#ffc400" top={300} size={120} />
        </Shot>
      </Sequence>
      <Sequence {...span(PA, 'ita', 'bra')}>
        <Shot name="pd">
          <Pill text="ITALIA" bg="#009246" top={300} size={120} />
        </Shot>
      </Sequence>
      <Sequence {...span(PA, 'bra', 'fin')}>
        <Shot name="ta" from={30}>
          <Pill text="BRASIL" bg="#ffdf00" fg="#009c3b" top={300} size={120} />
        </Shot>
      </Sequence>
      <Sequence {...span(PA, 'fin', 'end')}>
        <EndCard question="¡Comentá tu país!" sub="y vení a defenderlo" />
      </Sequence>
      <Captions />
    </AbsoluteFill>
  </VoiceProvider>
);
