import {loadFont} from '@remotion/fonts';
import {interpolate, random, spring, staticFile} from 'remotion';

export const FPS = 30;
export const IP = 'atlanticpvp.club';
export const DISCORD = 'discord.gg/CWPr2vrsn';

export const pixelFont = 'PressStart2P';
export const titleFont = 'Anton';
export const bodyFont = 'Montserrat';
loadFont({family: titleFont, url: staticFile('fonts/Anton-Regular.woff2'), weight: '400'});
loadFont({family: bodyFont, url: staticFile('fonts/Montserrat-Variable.woff2'), weight: '100 900'});
loadFont({family: pixelFont, url: staticFile('fonts/PressStart2P.woff2'), weight: '400'});

export const c = {
  deep: '#020815',
  navy: '#06183a',
  ocean: '#0b3a78',
  blue: '#3d9bff',
  ice: '#9fdcff',
  cyan: '#38e1ff',
  gold: '#f6c453',
  goldDark: '#7a4a10',
  stone: '#1b2a44',
  discord: '#5865F2',
  white: '#ffffff',
};

/** Sombra en capas para letras "de bloque" con volumen. */
export const blockShadow = (color: string, depth = 10, glow?: string) => {
  const layers: string[] = [];
  for (let i = 1; i <= depth; i++) layers.push(`${i}px ${i}px 0 ${color}`);
  layers.push(`${depth + 4}px ${depth + 8}px 24px rgba(0,0,0,0.6)`);
  if (glow) layers.push(`0 0 40px ${glow}`);
  return layers.join(', ');
};

/** Entrada con rebote: 0 -> 1. */
export const pop = (frame: number, at: number, fps = FPS, damping = 11) =>
  spring({frame: frame - at, fps, config: {damping, stiffness: 170, mass: 0.7}});

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Temblor de cámara que decae después de cada golpe. */
export const shake = (frame: number, hits: number[], amount = 26) => {
  let x = 0;
  let y = 0;
  let r = 0;
  for (const h of hits) {
    const d = frame - h;
    if (d < 0 || d > 14) continue;
    const k = Math.exp(-d / 4) * amount;
    x += (random(`sx${h}-${d}`) * 2 - 1) * k;
    y += (random(`sy${h}-${d}`) * 2 - 1) * k;
    r += (random(`sr${h}-${d}`) * 2 - 1) * k * 0.04;
  }
  return `translate(${x}px, ${y}px) rotate(${r}deg)`;
};

/** Destello blanco que se apaga rápido. */
export const flash = (frame: number, hits: number[], len = 8) => {
  let o = 0;
  for (const h of hits) if (frame >= h) o = Math.max(o, interpolate(frame - h, [0, len], [0.85, 0], clamp));
  return o;
};
