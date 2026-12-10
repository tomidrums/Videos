import React from 'react';
import {interpolate, spring, useCurrentFrame} from 'remotion';
import {bodyFont, c} from './theme';
import {useWords} from './timing';
import {FPS} from './timings';

/** Subtítulos palabra por palabra (estilo TikTok): las palabras aparecen al decirse, las clave en celeste. */
export const Captions: React.FC<{top?: number}> = ({top = 1530}) => {
  const frame = useCurrentFrame();
  const WORDS = useWords();
  const t = frame / FPS;
  const current = [...WORDS].reverse().find((w) => w.start <= t);
  if (!current) return null;
  const chunkWords = WORDS.filter((w) => w.chunk === current.chunk);
  const last = chunkWords[chunkWords.length - 1];
  const next = WORDS.find((w) => w.chunk === current.chunk + 1);
  // si hay una pausa larga, el bloque se va 0.5 s después de la última palabra
  const hideAt = Math.min(next ? next.start : Infinity, last.end + 0.5);
  if (t >= hideAt) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 70,
        width: 940,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '4px 34px',
      }}
    >
      {chunkWords
        .filter((w) => w.start <= t)
        .map((w, i) => {
          const f = frame - Math.round(w.start * FPS);
          const s = spring({frame: f, fps: FPS, config: {damping: 12, stiffness: 220, mass: 0.5}});
          const active = w === current;
          return (
            <span
              key={i}
              style={{
                fontFamily: bodyFont,
                fontWeight: 900,
                fontSize: 62,
                textTransform: 'uppercase',
                color: w.hi ? c.cyan : c.white,
                WebkitTextStroke: '9px #000',
                paintOrder: 'stroke fill',
                textShadow: '0 6px 0 rgba(0,0,0,0.85)',
                display: 'inline-block',
                transform: `scale(${interpolate(s, [0, 1], [0.6, active ? 1.08 : 1])}) translateY(${(1 - s) * 18}px)`,
              }}
            >
              {w.text}
            </span>
          );
        })}
    </div>
  );
};
