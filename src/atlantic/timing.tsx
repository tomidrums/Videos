import React, {createContext, useContext} from 'react';
import {FPS, Word, WORDS} from './timings';

/** Palabras de la voz del video actual + cuadro (global) en que arranca la escena. */
const TimingCtx = createContext<{words: Word[]; offset: number}>({words: WORDS, offset: 0});

export const VoiceProvider: React.FC<{words: Word[]; children: React.ReactNode}> = ({words, children}) => (
  <TimingCtx.Provider value={{words, offset: 0}}>{children}</TimingCtx.Provider>
);

/** Marca el cuadro global en que empieza una escena (para pasar tiempos de voz a cuadros locales). */
export const SceneAt: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const {words} = useContext(TimingCtx);
  return <TimingCtx.Provider value={{words, offset: at}}>{children}</TimingCtx.Provider>;
};

export const useWords = () => useContext(TimingCtx).words;

/** Devuelve f(palabra) = cuadro local en que se dice; `fallback` si la palabra no está en este video. */
export const useWordAt = () => {
  const {words, offset} = useContext(TimingCtx);
  return (match: string, nth = 0, fallback = 99999) => {
    const hits = words.filter((w) => w.text.toLowerCase().includes(match.toLowerCase()));
    return hits[nth] ? Math.round(hits[nth].start * FPS) - offset : fallback;
  };
};
