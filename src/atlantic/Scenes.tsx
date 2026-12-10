import React from 'react';
import {AbsoluteFill, Img, interpolate, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {PixelIcon, Shockwave, SpinRays} from './Ocean';
import {Skin3D} from './Skin3D';
import {blockShadow, bodyFont, c, clamp, DISCORD, flash, IP, pixelFont, pop, shake, titleFont} from './theme';
import {useWordAt} from './timing';

const LOGO = staticFile('atlantic/logo.png');

export const Flash: React.FC<{hits: number[]; color?: string}> = ({hits, color = '#fff'}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{background: color, opacity: flash(frame, hits), pointerEvents: 'none'}} />;
};

export const Title: React.FC<{
  children: React.ReactNode;
  size: number;
  color?: string;
  shadow?: string;
  style?: React.CSSProperties;
}> = ({children, size, color = c.white, shadow = '#0a1a33', style}) => (
  <div
    style={{
      fontFamily: titleFont,
      fontSize: size,
      lineHeight: 1,
      color,
      textTransform: 'uppercase',
      textAlign: 'center',
      letterSpacing: 2,
      WebkitTextStroke: `3px ${shadow}`,
      textShadow: blockShadow(shadow, Math.round(size / 18)),
      ...style,
    }}
  >
    {children}
  </div>
);

/** Texto que entra "golpeando": grande y borroso -> tamaño final. */
export const Slam: React.FC<{at: number; children: React.ReactNode; from?: number}> = ({at, children, from = 2.4}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const p = pop(frame, at, 30, 13);
  const scale = interpolate(p, [0, 1], [from, 1]);
  const blur = interpolate(frame - at, [0, 5], [14, 0], clamp);
  const opacity = interpolate(frame - at, [0, 3], [0, 1], clamp);
  return <div style={{transform: `scale(${scale})`, filter: `blur(${blur}px)`, opacity}}>{children}</div>;
};

// ------------------------------------------------------------------ 1. Gancho (con la skin)
export const Hook: React.FC = () => {
  const wordAt = useWordAt();
  const frame = useCurrentFrame();
  const fSky = wordAt('SkylexMC');
  const fVuelve = wordAt('llega');
  const hits = [0, fSky, fVuelve];
  const glitch = frame >= fVuelve && frame < fVuelve + 12 && frame % 3 === 0 ? (random(`g${frame}`) - 0.5) * 30 : 0;
  const zoom = interpolate(frame, [0, 108], [1, 1.08]);
  const enter = pop(frame, 0, 30, 14);
  const yaw = interpolate(enter, [0, 1], [-320, 0]) + Math.sin(frame / 16) * 22 - 10;
  const waveAt = Math.min(fVuelve, 92);
  const waveAmt = interpolate(frame, [waveAt - 8, waveAt, 100, 108], [0, 1, 1, 0], clamp);
  const swing = Math.sin(frame / 7) * 10;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 55%, #0f3470 0%, ${c.deep} 72%)`}}>
      <AbsoluteFill style={{transform: `${shake(frame, hits, 20)} scale(${zoom})`}}>
        <div style={{position: 'absolute', top: 170, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
          <Slam at={2}>
            <Title size={96} color={c.ice}>
              De los creadores de
            </Title>
          </Slam>
          <Slam at={fSky} from={3}>
            <Title size={200} color={c.gold} shadow={c.goldDark} style={{textShadow: blockShadow(c.goldDark, 13, 'rgba(246,196,83,0.6)')}}>
              SkylexMC
            </Title>
          </Slam>
          <Slam at={fVuelve}>
            <div style={{transform: `translateX(${glitch}px)`}}>
              <Title size={92} color={c.cyan}>
                llega algo nuevo...
              </Title>
            </div>
          </Slam>
        </div>
        {/* foco y plataforma */}
        <div style={{position: 'absolute', left: 190, top: 700, width: 700, height: 800, background: 'radial-gradient(ellipse at 50% 60%, rgba(80,200,255,0.5), rgba(80,200,255,0) 65%)'}} />
        <div style={{position: 'absolute', left: 320, top: 1405, width: 440, height: 90, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(56,225,255,0.9), rgba(56,225,255,0.15) 70%, rgba(56,225,255,0))', opacity: enter}} />
        <div style={{position: 'absolute', left: 540, top: 1450 + (1 - enter) * 700, filter: 'drop-shadow(0 0 18px rgba(120,220,255,0.9)) drop-shadow(0 0 4px #bdf)'}}>
          <Skin3D
            s={21}
            pose={{
              yaw,
              pitch: -6,
              headYaw: Math.sin(frame / 25) * 12,
              headPitch: -4,
              rightArm: waveAmt > 0 ? [-15 * waveAmt, 150 * waveAmt + Math.sin(frame / 2.4) * 22 * waveAmt] : [swing, 0],
              leftArm: [-swing, 0],
              rightLeg: -swing * 0.6,
              leftLeg: swing * 0.6,
            }}
          />
        </div>
      </AbsoluteFill>
      <Flash hits={hits} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 2. Logo
export const LogoReveal: React.FC = () => {
  const wordAt = useWordAt();
  const frame = useCurrentFrame();
  const p = pop(frame, 0, 30, 9);
  const scale = interpolate(p, [0, 1], [2.6, 1]);
  const bob = Math.sin(frame / 12) * 10;
  const shine = interpolate(frame, [14, 44], [-60, 160], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: shake(frame, [0], 34)}}>
        <div style={{position: 'absolute', left: 540, top: 820}}>
          <SpinRays color="rgba(140,215,255,0.55)" size={1900} opacity={interpolate(frame, [0, 10], [0, 0.7], clamp)} />
          <div
            style={{
              position: 'absolute',
              width: 900,
              height: 900,
              left: -450,
              top: -450,
              borderRadius: '50%',
              background: 'radial-gradient(closest-side, rgba(56,225,255,0.45), rgba(56,225,255,0))',
            }}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            left: 70,
            top: 370 + bob,
            width: 940,
            height: 940,
            transform: `scale(${scale})`,
            opacity: interpolate(frame, [0, 3], [0, 1], clamp),
          }}
        >
          <Img src={LOGO} style={{width: '100%', height: '100%', filter: 'drop-shadow(0 30px 40px rgba(0,0,0,0.7))'}} />
          {/* brillo que recorre el logo */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(110deg, rgba(255,255,255,0) ${shine - 12}%, rgba(255,255,255,0.75) ${shine}%, rgba(255,255,255,0) ${shine + 12}%)`,
              WebkitMaskImage: `url(${LOGO})`,
              WebkitMaskSize: '100% 100%',
              maskImage: `url(${LOGO})`,
              maskSize: '100% 100%',
              mixBlendMode: 'overlay',
            }}
          />
        </div>
        <div style={{position: 'absolute', top: 1335, width: '100%', display: 'flex', justifyContent: 'center'}}>
          <Slam at={wordAt('nuevo,')} from={1.8}>
            <div style={{padding: '14px 40px', borderRadius: 999, background: c.gold, border: '5px solid #fff', fontFamily: titleFont, fontSize: 64, color: '#3a2306', letterSpacing: 2, boxShadow: '0 0 40px rgba(246,196,83,0.7)'}}>
              ABRE MUY PRONTO
            </div>
          </Slam>
        </div>
      </AbsoluteFill>
      <Shockwave at={0} />
      <Shockwave at={4} color={c.cyan} max={2200} />
      <Flash hits={[0]} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 3. Modalidad: suspenso -> BoxPvP Fútbol
export const MapClip: React.FC<{name: string}> = ({name}) => (
  <OffthreadVideo src={staticFile(`atlantic/map/${name}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
);

export const Header: React.FC<{tag?: string; tagAt?: number}> = ({tag, tagAt = 0}) => {
  const frame = useCurrentFrame();
  const p = pop(frame, tagAt, 30, 12);
  return (
    <div style={{position: 'absolute', top: 150, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
      <Title size={150} color={c.gold} shadow={c.goldDark} style={{textShadow: blockShadow(c.goldDark, 10, 'rgba(0,0,0,0.6)')}}>
        BoxPvP
      </Title>
      <Title size={118} color={c.white} shadow="#0c3b14" style={{textShadow: blockShadow('#0c3b14', 8, 'rgba(0,0,0,0.6)')}}>
        Fútbol
      </Title>
      {tag && frame >= tagAt && (
        <div style={{marginTop: 16, transform: `scale(${p})`, padding: '10px 30px', borderRadius: 14, background: c.cyan, fontFamily: bodyFont, fontWeight: 900, fontSize: 44, color: '#04202b', letterSpacing: 1}}>
          {tag}
        </div>
      )}
    </div>
  );
};

export const ModeReveal: React.FC = () => {
  const wordAt = useWordAt();
  const frame = useCurrentFrame();
  const reveal = 78; // 10.5 s
  const dark = interpolate(frame, [0, reveal - 1, reveal], [0.82, 0.62, 0], clamp);
  const blur = interpolate(frame, [0, reveal - 1, reveal], [10, 6, 0], clamp);
  const p = pop(frame, reveal, 30, 9);
  const scale = interpolate(p, [0, 1], [2.8, 1]);
  const q = Math.floor(frame / 4) % 2 === 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: `blur(${blur}px)`, transform: frame >= reveal ? shake(frame, [reveal], 30) : undefined}}>
        <MapClip name="a" />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(2,8,21,${dark})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.6) 100%)'}} />
      {frame < reveal && (
        <div style={{position: 'absolute', top: 640, width: '100%'}}>
          <Slam at={2} from={1.8}>
            <Title size={110} color={c.ice}>
              Nueva
            </Title>
            <Title size={150}>modalidad</Title>
          </Slam>
          <div style={{height: 40}} />
          <Slam at={wordAt('espera')} from={2}>
            <Title size={220} color={q ? c.gold : c.cyan} shadow="#000">
              ???
            </Title>
          </Slam>
        </div>
      )}
      {frame >= reveal && (
        <div style={{transform: `scale(${scale})`, transformOrigin: '50% 25%'}}>
          <Header tag={frame >= wordAt('Fútbol') ? 'NUEVA MODALIDAD' : undefined} tagAt={wordAt('Fútbol')} />
        </div>
      )}
      <Shockwave at={reveal} color={c.gold} />
      <Flash hits={[0, reveal]} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 3b. El estadio
export const Estadio: React.FC = () => {
  const wordAt = useWordAt();
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={57}>
        <MapClip name="b" />
      </Sequence>
      <Sequence from={57}>
        <MapClip name="c" />
      </Sequence>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.6) 100%)'}} />
      <Header tag="ESTADIO MUNDIALISTA" tagAt={wordAt('estadio')} />
      <Flash hits={[0, 57]} color={c.white} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 4. Se busca staff
const Stripes: React.FC<{top: number; dir: 1 | -1}> = ({top, dir}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: 'absolute',
        left: -60,
        top,
        width: 1200,
        height: 70,
        transform: 'rotate(-4deg)',
        background: `repeating-linear-gradient(45deg, ${c.gold} 0 40px, #111 40px 80px)`,
        backgroundPosition: `${dir * frame * 6}px 0`,
        boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
        borderTop: '4px solid #000',
        borderBottom: '4px solid #000',
      }}
    />
  );
};

const RoleCard: React.FC<{at: number; icon: 'sword' | 'shield' | 'pick'; label: string}> = ({at, icon, label}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const p = pop(frame, at, 30, 12);
  return (
    <div
      style={{
        width: 290,
        height: 300,
        borderRadius: 28,
        background: 'linear-gradient(180deg, rgba(20,60,120,0.95), rgba(6,20,50,0.95))',
        border: `5px solid ${c.cyan}`,
        boxShadow: `0 0 30px rgba(56,225,255,0.5), inset 0 0 30px rgba(56,225,255,0.25)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 26,
        transform: `scale(${p}) rotate(${(1 - p) * -20}deg)`,
      }}
    >
      <PixelIcon name={icon} size={130} />
      <div style={{fontFamily: titleFont, fontSize: 50, color: c.white, letterSpacing: 2, textShadow: blockShadow('#06183a', 4)}}>{label}</div>
    </div>
  );
};

export const Staff: React.FC = () => {
  const wordAt = useWordAt();
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 3.5) * 0.03;
  const alarm = 0.18 + 0.18 * Math.sin(frame / 4);
  const ctaAt = wordAt('Postulate');
  const ctaPop = pop(frame, ctaAt, 30, 10);
  const arrow = Math.sin(frame / 4) * 14;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 35%, rgba(246,196,83,${alarm}), rgba(0,0,0,0) 60%)`}} />
      <AbsoluteFill style={{transform: shake(frame, [0], 34)}}>
        <Stripes top={190} dir={1} />
        <div style={{position: 'absolute', top: 330, width: '100%'}}>
          <Slam at={0} from={3}>
            <Title size={150}>Se busca</Title>
          </Slam>
          <div style={{transform: `scale(${pulse})`}}>
            <Slam at={wordAt('staff')} from={3}>
              <Title size={300} color={c.gold} shadow={c.goldDark} style={{textShadow: blockShadow(c.goldDark, 16, 'rgba(246,196,83,0.7)')}}>
                Staff
              </Title>
            </Slam>
          </div>
        </div>
        <div style={{position: 'absolute', top: 900, width: '100%', display: 'flex', justifyContent: 'center', gap: 24}}>
          <RoleCard at={wordAt('mods')} icon="sword" label="MODS" />
          <RoleCard at={wordAt('helpers')} icon="shield" label="HELPERS" />
          <RoleCard at={wordAt('builders')} icon="pick" label="BUILDERS" />
        </div>
        {frame >= ctaAt && (
          <div
            style={{
              position: 'absolute',
              top: 1270,
              left: 70,
              width: 940,
              padding: '24px 0',
              borderRadius: 999,
              background: c.discord,
              border: '5px solid #fff',
              boxShadow: `0 0 50px ${c.discord}`,
              textAlign: 'center',
              fontFamily: bodyFont,
              fontWeight: 900,
              fontSize: 54,
              color: '#fff',
              transform: `scale(${ctaPop}) translateY(${arrow * 0.3}px)`,
            }}
          >
            {DISCORD}
          </div>
        )}
        <Stripes top={1810} dir={-1} />
      </AbsoluteFill>
      <Shockwave at={0} color={c.gold} />
      <Flash hits={[0]} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 5. IP
export const IPScene: React.FC = () => {
  const wordAt = useWordAt();
  const frame = useCurrentFrame();
  const typeAt = wordAt('atlanticpvp.club');
  const chars = Math.max(0, Math.min(IP.length, Math.floor((frame - typeAt) / 1.8) + 1));
  const typed = frame < typeAt ? '' : IP.slice(0, chars);
  const cursor = Math.floor(frame / 8) % 2 === 0 ? '_' : ' ';
  const card = pop(frame, 4, 30, 14);
  const bigAt = typeAt + 4;
  const big = pop(frame, bigAt, 30, 9);
  const glow = 0.5 + 0.5 * Math.sin(frame / 5);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 300, width: '100%'}}>
        <Slam at={0} from={2.2}>
          <Title size={120} color={c.ice}>
            IP del servidor
          </Title>
        </Slam>
      </div>
      {/* entrada estilo lista de servidores */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 560,
          width: 960,
          height: 210,
          background: 'rgba(0,0,0,0.65)',
          border: '4px solid #8b8b8b',
          outline: '4px solid #000',
          display: 'flex',
          alignItems: 'center',
          gap: 28,
          padding: '0 26px',
          boxSizing: 'border-box',
          transform: `translateX(${(1 - card) * -1100}px)`,
        }}
      >
        <Img src={LOGO} style={{width: 160, height: 160}} />
        <div style={{flex: 1, fontFamily: pixelFont, lineHeight: 1.6}}>
          <div style={{fontSize: 34, color: '#fff', textShadow: '4px 4px 0 #3f3f3f'}}>AtlanticPvP</div>
          <div style={{fontSize: 28, color: '#7fdcff', textShadow: '3px 3px 0 #1a3a4a', marginTop: 14}}>
            {typed}
            {chars < IP.length ? cursor : ''}
          </div>
        </div>
        <svg width={60} height={50} viewBox="0 0 12 10" shapeRendering="crispEdges">
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={i * 2.4} y={8 - i * 2} width={2} height={2 + i * 2} fill={frame > bigAt - 8 + i * 2 ? '#3ce24a' : '#3a3a3a'} />
          ))}
        </svg>
      </div>
      {frame >= bigAt && (
        <div style={{position: 'absolute', top: 920, width: '100%', textAlign: 'center', transform: `scale(${big})`}}>
          <div
            style={{
              display: 'inline-block',
              padding: '40px 50px',
              borderRadius: 34,
              background: 'linear-gradient(180deg, rgba(14,60,130,0.95), rgba(4,18,46,0.95))',
              border: `6px solid ${c.cyan}`,
              boxShadow: `0 0 ${40 + glow * 50}px rgba(56,225,255,${0.5 + glow * 0.4})`,
            }}
          >
            <div style={{fontFamily: titleFont, fontSize: 100, color: '#fff', letterSpacing: 2, textShadow: blockShadow('#06183a', 7)}}>{IP}</div>
          </div>
          <div style={{marginTop: 60}}>
            <Title size={80} color={c.gold} shadow={c.goldDark}>
              ¡Anotala!
            </Title>
          </div>
        </div>
      )}
      <Flash hits={[0]} color={c.cyan} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 6. Discord + cierre
export const DiscordMark: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path
      d="M20 22 Q50 10 80 22 L88 70 Q72 84 62 84 L57 75 Q50 77 43 75 L38 84 Q28 84 12 70 Z"
      fill="#fff"
    />
    <ellipse cx="37" cy="52" rx="7" ry="8" fill={c.discord} />
    <ellipse cx="63" cy="52" rx="7" ry="8" fill={c.discord} />
  </svg>
);

export const Outro: React.FC<{extra?: string}> = ({extra}) => {
  const frame = useCurrentFrame();
  const fin = pop(frame, 3, 30, 9);
  const card = pop(frame, 14, 30, 11);
  const bob = Math.sin(frame / 10) * 8;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: shake(frame, [3], 26)}}>
        <div style={{position: 'absolute', left: 540, top: 500}}>
          <SpinRays color="rgba(246,196,83,0.5)" size={1500} opacity={0.6} />
        </div>
        <div style={{position: 'absolute', left: 260, top: 200 + bob, width: 560, height: 560, transform: `scale(${fin})`}}>
          <Img src={LOGO} style={{width: '100%', height: '100%', filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.7))'}} />
        </div>
        <div style={{position: 'absolute', top: 800, width: '100%', transform: `scale(${fin})`}}>
          <Title size={140} color={c.gold} shadow={c.goldDark} style={{textShadow: blockShadow(c.goldDark, 12, 'rgba(246,196,83,0.6)')}}>
            ¡Te esperamos!
          </Title>
          <div style={{height: 30}} />
          <div style={{fontFamily: pixelFont, fontSize: 44, color: '#fff', textAlign: 'center', textShadow: '4px 4px 0 #06183a'}}>{IP}</div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 110,
            top: 1150,
            width: 860,
            padding: '26px 0',
            borderRadius: 30,
            background: `linear-gradient(180deg, #6f7bff, ${c.discord})`,
            border: '5px solid #fff',
            boxShadow: '0 0 60px rgba(88,101,242,0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 22,
            transform: `scale(${card})`,
          }}
        >
          <DiscordMark size={90} />
          <div style={{fontFamily: bodyFont, fontWeight: 900, fontSize: 56, color: '#fff'}}>{DISCORD}</div>
        </div>
        {extra && (
          <div style={{position: 'absolute', top: 1360, width: '100%', transform: `scale(${pop(frame, 24, 30, 11)})`}}>
            <Title size={64} color={c.cyan}>
              {extra}
            </Title>
          </div>
        )}
      </AbsoluteFill>
      <Shockwave at={3} color={c.gold} />
      <Flash hits={[3]} />
    </AbsoluteFill>
  );
};
