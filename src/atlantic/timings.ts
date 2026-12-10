// Tiempos de la voz (Fish Audio) y subtítulos palabra por palabra.
// Las frases se anclaron a las pausas detectadas en cada WAV; dentro de cada frase,
// las palabras se reparten según su largo hablado.
export const FPS = 30;

type Phrase = {start: number; end: number; words: string[]};
type Line = {id: string; at: number; phrases: Phrase[]};

/** Palabra con `*` = resaltada. Con `|n` se fuerza el peso (largo hablado). */
export const LINES: Line[] = [
  {id: '01_hook', at: 0.2, phrases: [
    {start: 0, end: 1.78, words: ['De', 'los', 'creadores', 'de', 'SkylexMC*|8']},
    {start: 1.95, end: 2.84, words: ['llega', 'algo', 'nuevo...*']},
  ]},
  {id: '02_logo', at: 3.75, phrases: [
    {start: 0, end: 1.44, words: ['Esto', 'es', 'AtlanticPvP.*|10']},
    {start: 1.73, end: 2.65, words: ['Un', 'servidor*', 'nuevo,*']},
    {start: 2.91, end: 3.83, words: ['que', 'abre', 'muy', 'pronto.*']},
  ]},
  {id: '03_modo', at: 8.0, phrases: [
    {start: 0.13, end: 2.17, words: ['Y', 'llega', 'con', 'una', 'modalidad*', 'que', 'nadie', 'se', 'espera...*']},
  ]},
  {id: '04_box', at: 10.5, phrases: [
    {start: 0, end: 1.29, words: ['¡BoxPvP*|6', 'Fútbol!*']},
  ]},
  {id: '05_estadio', at: 12.9, phrases: [
    {start: 0.13, end: 1.43, words: ['Un', 'estadio*', 'mundialista*', 'entero,']},
    {start: 1.63, end: 2.94, words: ['convertido', 'en', 'BoxPvP.*|6']},
  ]},
  {id: '06_staff', at: 16.8, phrases: [
    {start: 0.21, end: 2.02, words: ['Además,', 'estamos', 'buscando', 'staff:*']},
    {start: 2.21, end: 3.3, words: ['mods,*', 'helpers*', 'y', 'builders.*']},
    {start: 3.57, end: 4.8, words: ['Postulate', 'en', 'nuestro', 'Discord.*']},
  ]},
  {id: '07_ip', at: 22.5, phrases: [
    {start: 0, end: 0.85, words: ['Entrá', 'con', 'la', 'IP:*|4']},
    {start: 0.9, end: 2.61, words: ['atlanticpvp.club*|10']},
  ]},
  {id: '08_fin', at: 24.75, phrases: [
    {start: 0.15, end: 0.93, words: ['¡Te', 'esperamos!*']},
  ]},
];

export type Word = {text: string; hi: boolean; start: number; end: number; chunk: number};

const parse = (w: string) => {
  const [raw, weight] = w.split('|');
  const hi = raw.endsWith('*');
  const text = hi ? raw.slice(0, -1) : raw;
  const spoken = text.replace(/[^\p{L}]/gu, '').length;
  return {text, hi, weight: weight ? Number(weight) : Math.max(1, spoken) + 1.5};
};

/** Todas las palabras con tiempos absolutos (s) y número de bloque de subtítulo. */
export const WORDS: Word[] = (() => {
  const out: Word[] = [];
  let chunk = 0;
  for (const line of LINES) {
    for (const ph of line.phrases) {
      const ws = ph.words.map(parse);
      const total = ws.reduce((a, w) => a + w.weight, 0);
      let t = line.at + ph.start;
      const dur = ph.end - ph.start;
      ws.forEach((w, i) => {
        if (i > 0 && i % 4 === 0) chunk++;
        const d = (w.weight / total) * dur;
        out.push({text: w.text, hi: w.hi, start: t, end: t + d, chunk});
        t += d;
      });
      chunk++;
    }
  }
  return out;
})();

/** Cuadro en que se empieza a decir la palabra n° `index` (base 0) que contiene `match`. */
export const wordFrame = (match: string, nth = 0) => {
  const hits = WORDS.filter((w) => w.text.toLowerCase().includes(match.toLowerCase()));
  return Math.round(hits[nth].start * FPS);
};
