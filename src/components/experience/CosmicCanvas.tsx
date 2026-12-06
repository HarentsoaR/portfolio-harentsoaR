'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import * as THREE from 'three';
import { CameraRig } from './CameraRig';
import { CosmicCore } from './CosmicCore';
import { CosmicParticles } from './CosmicParticles';
import type { CosmicPalette } from './cosmicPalette';
import { OrbitalSystem } from './OrbitalSystem';
import type { SectionAnchors } from './sectionAnchors';

type PointerState = { x: number; y: number };

function usePointerRef(reduced: boolean) {
  const pointerRef = useRef<PointerState>({ x: 0, y: 0 });

  useEffect(() => {
    if (reduced) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const onMove = (event: MouseEvent) => {
      pointerRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [reduced]);

  return pointerRef;
}

type CosmicCanvasProps = {
  palette: CosmicPalette;
  progressRef: MutableRefObject<number>;
  sectionsRef: MutableRefObject<SectionAnchors>;
  reduced: boolean;
  lowQuality: boolean;
  running: boolean;
};

function SceneBody({
  palette,
  progressRef,
  sectionsRef,
  pointerRef,
  reduced,
  lowQuality,
}: Omit<CosmicCanvasProps, 'running'> & {
  pointerRef: MutableRefObject<PointerState>;
}) {
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const scale = aspect < 0.8 ? 0.7 : aspect < 1.15 ? 0.8 : aspect < 1.5 ? 0.88 : 1;

  return (
    <group position={[0, -0.08, 0]} scale={scale}>
      <CosmicCore
        palette={palette}
        progressRef={progressRef}
        sectionsRef={sectionsRef}
        pointerRef={pointerRef}
        reduced={reduced}
      />
      <OrbitalSystem palette={palette} progressRef={progressRef} reduced={reduced} />
      <CosmicParticles
        palette={palette}
        progressRef={progressRef}
        reduced={reduced}
        count={lowQuality ? 560 : 1700}
      />
    </group>
  );
}

export default function CosmicCanvas({
  palette,
  progressRef,
  sectionsRef,
  reduced,
  lowQuality,
  running,
}: CosmicCanvasProps) {
  const pointerRef = usePointerRef(reduced);

  return (
    <Canvas
      camera={{ position: [0.15, 0.18, 11.4], fov: 38, near: 0.1, far: 80 }}
      dpr={lowQuality ? 1 : [1, 1.5]}
      frameloop={reduced ? 'demand' : running ? 'always' : 'never'}
      gl={{
        antialias: !lowQuality,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NoToneMapping;
      }}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={palette.ambient} color={palette.key} />
      <directionalLight
        position={[5.5, 7, 6]}
        intensity={palette.keyIntensity}
        color={palette.key}
      />
      <directionalLight
        position={[-6, 2.4, -4]}
        intensity={palette.rimIntensity}
        color={palette.edge}
      />
      <pointLight
        position={[2.6, -3.4, 3.8]}
        intensity={palette.edgeIntensity}
        color={palette.edge}
        distance={18}
      />

      <CameraRig
        progressRef={progressRef}
        sectionsRef={sectionsRef}
        pointerRef={pointerRef}
        reduced={reduced}
      />
      <SceneBody
        palette={palette}
        progressRef={progressRef}
        sectionsRef={sectionsRef}
        pointerRef={pointerRef}
        reduced={reduced}
        lowQuality={lowQuality}
      />
    </Canvas>
  );
}
