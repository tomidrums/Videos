import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {c, clamp} from './theme';

/** Fondo submarino: degradé profundo, rayos de luz que se mecen, cáusticas, burbujas y partículas. */
export const Ocean: React.FC<{intensity?: number}> = ({intensity = 1}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${c.ocean} 0%, ${c.navy} 38%, ${c.deep} 100%)`}}>
      {/* rayos de luz desde la superficie */}
      <AbsoluteFill style={{opacity: 0.55 * intensity, mixBlendMode: 'screen'}}>
        {[...Array(7)].map((_, i) => {
          const x = 80 + i * 150 + Math.sin(t * 0.6 + i) * 40;
          const w = 70 + random(`rw${i}`) * 110;
          const o = 0.25 + 0.25 * Math.sin(t * 1.3 + i * 1.7);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: -200,
                width: w,
                height: 1700,
                background: `linear-gradient(180deg, rgba(160,225,255,${o}) 0%, rgba(160,225,255,0) 100%)`,
                transform: `rotate(${12 + Math.sin(t * 0.5 + i) * 4}deg)`,
                transformOrigin: 'top center',
                filter: 'blur(18px)',
              }}
            />
          );
        })}
      </AbsoluteFill>
      {/* cáusticas en la parte de arriba */}
      <AbsoluteFill style={{opacity: 0.35 * intensity, mixBlendMode: 'screen'}}>
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: random(`cx${i}`) * 1080 + Math.sin(t + i) * 60 - 150,
              top: random(`cy${i}`) * 500 - 120 + Math.cos(t * 0.8 + i) * 40,
              width: 300,
              height: 180,
              borderRadius: '50%',
              background: 'radial-gradient(closest-side, rgba(120,220,255,0.6), rgba(120,220,255,0))',
            }}
          />
        ))}
      </AbsoluteFill>
      <Bubbles count={34} />
      {/* viñeta */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)'}} />
    </AbsoluteFill>
  );
};

export const Bubbles: React.FC<{count: number; speed?: number}> = ({count, speed = 1}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {[...Array(count)].map((_, i) => {
        const size = 6 + random(`bs${i}`) * 26;
        const v = (2 + random(`bv${i}`) * 5) * speed;
        const y = ((random(`by${i}`) * 2200 - frame * v) % 2200 + 2200) % 2200 - 150;
        const x = random(`bx${i}`) * 1080 + Math.sin(frame / 14 + i) * 14;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              border: '2px solid rgba(190,235,255,0.55)',
              background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.7) 0 15%, rgba(140,210,255,0.08) 40%)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Rayos giratorios detrás de un elemento (logo). */
export const SpinRays: React.FC<{color: string; size: number; opacity?: number}> = ({color, size, opacity = 0.5}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: 'absolute',
        width: size,
        height: size,
        left: -size / 2,
        top: -size / 2,
        borderRadius: '50%',
        opacity,
        background: `repeating-conic-gradient(from ${frame * 0.6}deg, ${color} 0deg 7deg, rgba(0,0,0,0) 7deg 20deg)`,
        WebkitMaskImage: 'radial-gradient(closest-side, black 20%, transparent 100%)',
        maskImage: 'radial-gradient(closest-side, black 20%, transparent 100%)',
      }}
    />
  );
};

/** Anillo de onda expansiva. */
export const Shockwave: React.FC<{at: number; color?: string; max?: number}> = ({at, color = c.ice, max = 1500}) => {
  const frame = useCurrentFrame();
  const d = frame - at;
  if (d < 0 || d > 22) return null;
  const p = Easing.out(Easing.cubic)(d / 22);
  const r = p * max;
  return (
    <div
      style={{
        position: 'absolute',
        left: 540 - r / 2,
        top: 960 - r / 2,
        width: r,
        height: r,
        borderRadius: '50%',
        border: `${interpolate(p, [0, 1], [40, 2])}px solid ${color}`,
        opacity: 1 - p,
        boxShadow: `0 0 60px ${color}`,
      }}
    />
  );
};

const wavePath = (w: number, h: number, phase: number, amp: number) => {
  let d = `M 0 ${amp}`;
  for (let x = 0; x <= w; x += 20) {
    const y = amp + Math.sin(x / 90 + phase) * amp * 0.6 + Math.sin(x / 37 + phase * 1.7) * amp * 0.25;
    d += ` L ${x} ${y}`;
  }
  const bottom = h - amp;
  for (let x = w; x >= 0; x -= 20) {
    const y = bottom + Math.sin(x / 80 - phase) * amp * 0.6;
    d += ` L ${x} ${y}`;
  }
  return d + ' Z';
};

/** Ola que barre la pantalla de abajo hacia arriba (transición). Cubre todo en el cuadro `cover`. */
export const WaveWipe: React.FC<{cover: number}> = ({cover}) => {
  const frame = useCurrentFrame();
  const H = 3400;
  const start = cover - 14;
  const end = cover + 14;
  if (frame < start || frame > end) return null;
  // top va de 1950 (abajo) a -(H) (arriba), pasando por -(H-1920)/2 en `cover`
  const top = interpolate(frame, [start, cover, end], [1950, -(H - 1920) / 2, -H - 50], clamp);
  const ph = frame / 4;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={1080} height={H} style={{position: 'absolute', top, left: 0}} viewBox={`0 0 1080 ${H}`}>
        <defs>
          <linearGradient id="wv" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bff0ff" />
            <stop offset="0.04" stopColor="#3fb2ff" />
            <stop offset="0.5" stopColor="#0a4fa8" />
            <stop offset="0.96" stopColor="#3fb2ff" />
            <stop offset="1" stopColor="#bff0ff" />
          </linearGradient>
        </defs>
        <path d={wavePath(1080, H, ph, 90)} fill="url(#wv)" />
        <path d={wavePath(1080, 260, ph + 2, 60)} fill="rgba(255,255,255,0.55)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Íconos pixel-art (strings de 10x10). */
const SPRITES: Record<string, {map: string[]; pal: Record<string, string>}> = {
  sword: {
    map: [
      '........ab',
      '.......abb',
      '......abb.',
      '.....abb..',
      'c...abb...',
      '.c.abb....',
      '..cbb.....',
      '..dc......',
      '.d..c.....',
      'd.........',
    ],
    pal: {a: '#c9fbff', b: '#38d6e8', c: '#7a4a10', d: '#4b2c08'},
  },
  shield: {
    map: [
      '.aaaaaaaa.',
      'abbbccbbba',
      'abbbccbbba',
      'acccccccca',
      'abbbccbbba',
      'abbbccbbba',
      '.abbccbba.',
      '.abbccbba.',
      '..abccba..',
      '...aaaa...',
    ],
    pal: {a: '#2a3550', b: '#3d9bff', c: '#f6c453'},
  },
  pick: {
    map: [
      '..aaaaaa..',
      '.abbbbbba.',
      'ab..cc..ba',
      'a...cc...a',
      '....cc....',
      '....cc....',
      '....cc....',
      '....cc....',
      '....cc....',
      '....cc....',
    ],
    pal: {a: '#1f8f9e', b: '#4ff0ff', c: '#7a4a10'},
  },
};

export const PixelIcon: React.FC<{name: keyof typeof SPRITES; size: number}> = ({name, size}) => {
  const {map, pal} = SPRITES[name];
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" shapeRendering="crispEdges" style={{filter: 'drop-shadow(4px 4px 0 rgba(0,0,0,0.5))'}}>
      {map.flatMap((row, y) =>
        row.split('').map((ch, x) => (pal[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={pal[ch]} /> : null)),
      )}
    </svg>
  );
};
