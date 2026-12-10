import React from 'react';
import {staticFile} from 'remotion';

const SKIN = staticFile('atlantic/skin.png');

type BoxProps = {
  /** Tamaño en píxeles de la skin. */
  w: number;
  h: number;
  d: number;
  /** Esquina del "desplegado" de la caja en la textura 64x64. */
  u: number;
  v: number;
  s: number;
  inflate?: number;
};

const Face: React.FC<{
  fw: number;
  fh: number;
  tu: number;
  tv: number;
  s: number;
  transform: string;
  light: number;
}> = ({fw, fh, tu, tv, s, transform, light}) => (
  <div
    style={{
      position: 'absolute',
      left: (-fw * s) / 2,
      top: (-fh * s) / 2,
      width: fw * s,
      height: fh * s,
      backgroundImage: `url(${SKIN})`,
      backgroundSize: `${64 * s}px ${64 * s}px`,
      backgroundPosition: `${-tu * s}px ${-tv * s}px`,
      imageRendering: 'pixelated',
      backfaceVisibility: 'hidden',
      transform,
      filter: light === 1 ? undefined : `brightness(${light})`,
    }}
  />
);

/** Caja de Minecraft con las 6 caras tomadas de la skin, centrada en su origen. */
const Box: React.FC<BoxProps> = ({w, h, d, u, v, s, inflate = 0}) => {
  const k = inflate ? `scale3d(${(w + inflate) / w}, ${(h + inflate) / h}, ${(d + inflate) / d})` : '';
  return (
    <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: k}}>
      <Face fw={w} fh={h} tu={u + d} tv={v + d} s={s} light={1} transform={`translateZ(${(d * s) / 2}px)`} />
      <Face fw={w} fh={h} tu={u + 2 * d + w} tv={v + d} s={s} light={0.55} transform={`rotateY(180deg) translateZ(${(d * s) / 2}px)`} />
      <Face fw={d} fh={h} tu={u} tv={v + d} s={s} light={0.78} transform={`rotateY(-90deg) translateZ(${(w * s) / 2}px)`} />
      <Face fw={d} fh={h} tu={u + d + w} tv={v + d} s={s} light={0.78} transform={`rotateY(90deg) translateZ(${(w * s) / 2}px)`} />
      <Face fw={w} fh={d} tu={u + d} tv={v} s={s} light={1.25} transform={`rotateX(90deg) translateZ(${(h * s) / 2}px)`} />
      <Face fw={w} fh={d} tu={u + d + w} tv={v} s={s} light={0.5} transform={`rotateX(-90deg) translateZ(${(h * s) / 2}px)`} />
    </div>
  );
};

/** Parte articulada: pivote en (x, y), rota y cuelga la caja hacia abajo. */
const Part: React.FC<{
  x: number;
  y: number;
  s: number;
  rot?: string;
  dy: number;
  children: React.ReactNode;
}> = ({x, y, s, rot = '', dy, children}) => (
  <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: `translate3d(${x * s}px, ${y * s}px, 0) ${rot}`}}>
    <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: `translate3d(0, ${dy * s}px, 0)`}}>{children}</div>
  </div>
);

export type Pose = {
  yaw: number;
  pitch?: number;
  headYaw?: number;
  headPitch?: number;
  rightArm?: [number, number];
  leftArm?: [number, number];
  rightLeg?: number;
  leftLeg?: number;
};

/** Personaje 3D de Minecraft (modelo clásico) armado con CSS 3D a partir de la skin. Origen = pies. */
export const Skin3D: React.FC<{s: number; pose: Pose}> = ({s, pose}) => {
  const {yaw, pitch = -8, headYaw = 0, headPitch = 0, rightArm = [0, 0], leftArm = [0, 0], rightLeg = 0, leftLeg = 0} = pose;
  return (
    <div style={{position: 'relative', width: 0, height: 0, perspective: 2600, perspectiveOrigin: `0px ${-18 * s}px`}}>
      <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: `rotateX(${pitch}deg) rotateY(${yaw}deg)`}}>
        {/* cabeza */}
        <Part x={0} y={-24} s={s} dy={-4} rot={`rotateY(${headYaw}deg) rotateX(${headPitch}deg)`}>
          <Box w={8} h={8} d={8} u={0} v={0} s={s} />
          <Box w={8} h={8} d={8} u={32} v={0} s={s} inflate={1} />
        </Part>
        {/* torso */}
        <Part x={0} y={-24} s={s} dy={6}>
          <Box w={8} h={12} d={4} u={16} v={16} s={s} />
          <Box w={8} h={12} d={4} u={16} v={32} s={s} inflate={0.5} />
        </Part>
        {/* brazo derecho (a la izquierda de la pantalla) */}
        <Part x={-6} y={-22} s={s} dy={4} rot={`rotateX(${rightArm[0]}deg) rotateZ(${rightArm[1]}deg)`}>
            <Box w={4} h={12} d={4} u={40} v={16} s={s} />
            <Box w={4} h={12} d={4} u={40} v={32} s={s} inflate={0.5} />
        </Part>
        {/* brazo izquierdo */}
        <Part x={6} y={-22} s={s} dy={4} rot={`rotateX(${leftArm[0]}deg) rotateZ(${leftArm[1]}deg)`}>
            <Box w={4} h={12} d={4} u={32} v={48} s={s} />
            <Box w={4} h={12} d={4} u={48} v={48} s={s} inflate={0.5} />
        </Part>
        {/* piernas */}
        <Part x={-2} y={-12} s={s} dy={6} rot={`rotateX(${rightLeg}deg)`}>
          <Box w={4} h={12} d={4} u={0} v={16} s={s} />
          <Box w={4} h={12} d={4} u={0} v={32} s={s} inflate={0.5} />
        </Part>
        <Part x={2} y={-12} s={s} dy={6} rot={`rotateX(${leftLeg}deg)`}>
          <Box w={4} h={12} d={4} u={16} v={48} s={s} />
          <Box w={4} h={12} d={4} u={0} v={48} s={s} inflate={0.5} />
        </Part>
      </div>
    </div>
  );
};
