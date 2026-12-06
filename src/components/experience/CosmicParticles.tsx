'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import * as THREE from 'three';
import type { CosmicPalette } from './cosmicPalette';

const VERTEX = /* glsl */ `
  attribute float aScale;
  uniform float uSize;
  uniform float uPixelRatio;
  varying float vDepth;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    // Hard cap keeps near-camera motes from becoming blurred blobs.
    gl_PointSize = clamp(
      uSize * aScale * uPixelRatio * (26.0 / max(0.001, -mv.z)),
      0.5,
      4.5
    );
    vDepth = smoothstep(0.0, 1.0, min(1.0, 14.0 / max(0.001, -mv.z)));
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vDepth;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.04, d);
    gl_FragColor = vec4(uColor, a * uOpacity * vDepth);
  }
`;

type CosmicParticlesProps = {
  palette: CosmicPalette;
  progressRef: MutableRefObject<number>;
  reduced: boolean;
  count: number;
};

export function CosmicParticles({
  palette,
  progressRef,
  reduced,
  count,
}: CosmicParticlesProps) {
  const group = useRef<THREE.Points>(null);
  const { viewport } = useThree();

  const { positions, scales } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sc = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      // A lens-shaped shell: dense near the core plane, thinning outward.
      const radius = 2.1 + Math.pow(Math.random(), 1.7) * 8.4;
      const theta = Math.random() * Math.PI * 2;
      const height = (Math.random() - 0.5) * (0.35 + radius * 0.42);
      pos[i * 3] = Math.cos(theta) * radius;
      pos[i * 3 + 1] = height * Math.sin(theta * 0.5 + 1.2);
      pos[i * 3 + 2] = Math.sin(theta) * radius * 0.82;
      sc[i] = 0.35 + Math.random() * 1.25;
    }
    return { positions: pos, scales: sc };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uSize: { value: palette.dustSize },
      uPixelRatio: { value: 1 },
      uColor: { value: new THREE.Color(palette.dust) },
      uOpacity: { value: palette.dustOpacity },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    uniforms.uColor.value.set(palette.dust);
    uniforms.uOpacity.value = palette.dustOpacity;
    uniforms.uSize.value = palette.dustSize;
  }, [palette, uniforms]);

  useEffect(() => {
    uniforms.uPixelRatio.value = Math.min(viewport.dpr, 2);
  }, [uniforms, viewport.dpr]);

  useFrame((state) => {
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const t = state.clock.elapsedTime;
    if (!group.current) return;

    if (!reduced) {
      group.current.rotation.y = t * 0.012 + p * 0.28;
      group.current.rotation.x = 0.06 + Math.sin(t * 0.12) * 0.02;
      group.current.scale.setScalar(1 + p * 0.22);
    }
    uniforms.uOpacity.value =
      palette.dustOpacity * (0.55 + THREE.MathUtils.smoothstep(p, 0, 0.55) * 0.45);
  });

  const blending =
    palette.blending === 'additive' ? THREE.AdditiveBlending : THREE.NormalBlending;

  return (
    <points ref={group}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
      </bufferGeometry>
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        transparent
        depthWrite={false}
        blending={blending}
      />
    </points>
  );
}
