# 🥁 Videos de @tomi.drums (Remotion)

Videos verticales (1080×1920, 30 fps) para TikTok / Reels, hechos con [Remotion](https://www.remotion.dev).

## Video: "4 formas de tocar el RITMO DISCO" (~39 s)

1. **Gancho** – "4 formas de tocar el RITMO DISCO (la #3 casi nadie la enseña 👀)"
2. **La fórmula del disco** – bombo en los 4 tiempos, caja en 2 y 4, hi-hat abierto en la "y"
3. **#1 El clásico** – hi-hat en corcheas, se abre en la "y"
4. **#2 Semicorcheas** – hi-hat en semicorcheas abriendo en la "y"
5. **#3 Con ghost notes** – notas fantasma en la caja
6. **#4 Campana del ride** – ride en negras + campana en la "y"
7. **Tips pro** y **cierre** con llamado a seguir / comentar

Cada variante muestra una batería vista desde arriba que se ilumina con cada golpe, una grilla
de 16 semicorcheas con el conteo `1 e y a` y un cursor que avanza a tempo (115 BPM), con
audio de batería sintetizado y sincronizado.

## Uso

```bash
npm install
npm run studio   # previsualizar y editar en el navegador
npm run render   # genera out/ritmo-disco.mp4
```

## Cómo cambiar el contenido

- Ritmos, títulos y tips: `src/patterns.json` (cada fila = 16 semicorcheas).
  - Hi-hat: `x` cerrado, `o` abierto · Caja: `X` golpe, `g` ghost note · Bombo: `k` · Ride: `r` cuerpo, `b` campana
- Tempo: `bpm` en el mismo archivo (el audio se regenera solo con `npm run audio`).
- Textos del gancho, fórmula, tips y cierre: `src/scenes/`.
- Colores y usuario: `src/theme.ts`.

Fuentes incluidas: Anton y Montserrat (SIL Open Font License).

## Video: Promo AtlanticPvP (28 s, con voz)

Composición `AtlanticPvP` (`src/atlantic/`): gancho con la skin 3D del dueño ("El creador de SkylexMC vuelve…"),
ola + logo, suspenso y revelación de **BoxPvP Fútbol** con tomas 3D del estadio, "SE BUSCA STAFF", IP y Discord.
Subtítulos palabra por palabra sincronizados con la voz (`src/atlantic/timings.ts`).

- **Voz**: Fish Audio (voz `74cb095c…`). Editá `atlantic/guion.json` y al hacer push el workflow
  `tts-atlantic` regenera `public/atlantic/voz/*.wav` con el secreto `FISH_API_KEY`.
  Si cambia la voz, ajustá los tiempos de las frases en `timings.ts`.
- **Música/SFX**: `scripts/atlantic-audio.mjs` (sintetizada, sigue los tiempos de la voz).
- **Tomas del mapa**: `public/atlantic/map/{a,b,c}.mp4`, renderizadas desde `futbol_final.schem`
  con three.js (bloques de color + AO + sombras + bloom; sin texturas de Minecraft).

```bash
npm run atlantic         # promo completa (28 s)  -> out/atlanticpvp-promo-v3.mp4
npm run atlantic:corto   # corto (18 s), arranca con el estadio -> out/atlanticpvp-corto-15s.mp4
npm run atlantic:staff   # solo staff (10 s)      -> out/atlanticpvp-staff.mp4
npm run atlantic:estadio # recorrido del estadio (14 s) -> out/atlanticpvp-estadio.mp4
npm run atlantic:apertura # "Falta poco" + staff (11 s), con y sin música -> out/atlanticpvp-apertura-*.mp4
npm run atlantic:paises  # "¿Qué selección gana?" (10 s) -> out/atlanticpvp-paises.mp4
```

Los cortos están en `src/atlantic/Cortos.tsx` y `src/atlantic/Cortos2.tsx` y reusan las escenas de `Scenes.tsx`
(los tiempos de la voz de cada video se pasan por contexto, ver `timing.tsx`).
El workflow de voz solo genera las frases que todavía no tienen WAV.

Fuente pixel: Press Start 2P (SIL OFL).

### FutBox (gameplay real con voz)

`npm run atlantic:futbox` — 19,5 s armado con la grabación del server (`public/atlantic/gameplay/futbox.mp4`),
recortada a vertical, con voz y subtítulos grandes de una palabra por vez. `AtlanticFutboxSinMusica` es la versión
solo con voz y golpes, para sumarle un sonido de TikTok.
