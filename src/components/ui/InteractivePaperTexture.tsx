import { PaperTexture } from '@paper-design/shaders-react';
import { useEffect, useRef, useState } from 'react';

type InteractivePaperTextureProps = {
  image: string;
  className?: string;
};

type PaperFx = {
  contrast: number;
  roughness: number;
  fiber: number;
  crumples: number;
  folds: number;
  tx: number;
  ty: number;
};

const BASE: PaperFx = {
  contrast: 0.38,
  roughness: 0.41,
  fiber: 0.51,
  crumples: 0.42,
  folds: 0.32,
  tx: 0,
  ty: -1,
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export default function InteractivePaperTexture({ image, className = '' }: InteractivePaperTextureProps) {
  const [fx, setFx] = useState<PaperFx>(BASE);
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const target = {
      x: 0.5,
      y: 0.5,
      speed: 0,
      active: false,
    };

    const current = {
      x: 0.5,
      y: 0.5,
      speed: 0,
    };

    const onPointerMove = (event: PointerEvent) => {
      const host = hostRef.current;
      if (!host) return;
      const hostParent = host.parentElement as HTMLElement | null;
      if (!hostParent) return;
      const rect = hostParent.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (event.clientY - rect.top) / Math.max(1, rect.height);
      if (nx < 0 || nx > 1 || ny < 0 || ny > 1) {
        target.active = false;
        return;
      }

      const dx = nx - target.x;
      const dy = ny - target.y;
      target.x = nx;
      target.y = ny;
      target.speed = Math.min(1, Math.hypot(dx, dy) * 12);
      target.active = true;
    };

    const onPointerLeave = () => {
      target.active = false;
      target.speed = 0;
    };

    const loop = () => {
      const goalX = target.active ? target.x : 0.5;
      const goalY = target.active ? target.y : 0.5;
      const goalSpeed = target.active ? target.speed : 0;

      current.x += (goalX - current.x) * 0.12;
      current.y += (goalY - current.y) * 0.12;
      current.speed += (goalSpeed - current.speed) * 0.1;

      const centeredX = (current.x - 0.5) * 2;
      const centeredY = (current.y - 0.5) * 2;
      const energy = clamp(current.speed, 0, 1);

      setFx({
        contrast: clamp(BASE.contrast + energy * 0.08, 0.2, 0.8),
        roughness: clamp(BASE.roughness + energy * 0.14, 0.1, 0.95),
        fiber: clamp(BASE.fiber + energy * 0.12, 0.1, 0.95),
        crumples: clamp(BASE.crumples + energy * 0.16, 0.1, 0.95),
        folds: clamp(BASE.folds + energy * 0.12, 0.1, 0.95),
        tx: centeredX * 4,
        ty: -1 + centeredY * 4,
      });

      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerleave', onPointerLeave);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={hostRef} className={`absolute top-0 left-0 w-full h-full pointer-events-none z-20 ${className}`}>
      <PaperTexture
        contrast={fx.contrast}
        roughness={fx.roughness}
        fiber={fx.fiber}
        fiberSize={0.2}
        crumples={fx.crumples}
        crumpleSize={0.46}
        folds={fx.folds}
        foldCount={6}
        fade={0.07}
        drops={0.2}
        seed={17}
        image={image}
        scale={1}
        fit="cover"
        colorBack="#00000000"
        colorFront="#9FADBC"
        className="absolute top-0 left-0 mix-blend-difference bg-white bg-no-repeat w-full h-full pointer-events-none"
        style={{ translate: `${fx.tx}px ${fx.ty}px` }}
      />
    </div>
  );
}
