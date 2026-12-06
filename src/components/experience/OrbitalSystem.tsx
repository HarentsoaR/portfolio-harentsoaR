'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import * as THREE from 'three';
import type { CosmicPalette } from './cosmicPalette';

type RingSpec = {
  radius: number;
  eccentricity: number;
  tilt: [number, number, number];
  speed: number;
  opacity: number;
  segments: number;
};

const RINGS: RingSpec[] = [
  { radius: 2.2, eccentricity: 0.94, tilt: [0.44, 0.16, 0.18], speed: 0.5, opacity: 0.9, segments: 220 },
  { radius: 2.95, eccentricity: 0.92, tilt: [0.66, -0.36, 0.55], speed: -0.34, opacity: 0.62, segments: 240 },
  { radius: 3.85, eccentricity: 0.88, tilt: [0.24, 0.52, -0.3], speed: 0.22, opacity: 0.42, segments: 260 },
];

function buildRingGeometry(radius: number, eccentricity: number, segments: number) {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2;
    points.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius * eccentricity,
      ),
    );
  }
  return new THREE.BufferGeometry().setFromPoints(points);
}

type OrbitalSystemProps = {
  palette: CosmicPalette;
  progressRef: MutableRefObject<number>;
  reduced: boolean;
};

export function OrbitalSystem({ palette, progressRef, reduced }: OrbitalSystemProps) {
  const nodes = useRef<Array<THREE.Mesh | null>>([]);

  const rings = useMemo(
    () =>
      RINGS.map((spec) => {
        const material = new THREE.LineBasicMaterial({
          transparent: true,
          depthWrite: false,
          opacity: 0,
        });
        const geometry = buildRingGeometry(spec.radius, spec.eccentricity, spec.segments);
        const line = new THREE.Line(geometry, material);
        return { spec, material, geometry, line };
      }),
    [],
  );

  useEffect(() => {
    const blending =
      palette.blending === 'additive' ? THREE.AdditiveBlending : THREE.NormalBlending;
    rings.forEach(({ material, spec }) => {
      material.color.set(palette.ring);
      material.blending = blending;
      material.needsUpdate = true;
      material.opacity = spec.opacity * palette.ringOpacity;
    });
  }, [palette, rings]);

  useEffect(
    () => () => {
      rings.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      });
    },
    [rings],
  );

  useFrame((state) => {
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const t = state.clock.elapsedTime;
    const motion = reduced ? 0 : 1;
    const reveal = THREE.MathUtils.smoothstep(p, 0.02, 0.36);
    const fadeOut = 1 - THREE.MathUtils.smoothstep(p, 0.86, 1) * 0.85;

    rings.forEach(({ material, spec }) => {
      material.opacity =
        spec.opacity * palette.ringOpacity * (0.32 + reveal * 0.68) * fadeOut;
    });

    // Corpuscles sit on the same inclined plane as their ring.
    nodes.current.forEach((node, index) => {
      if (!node) return;
      const ringIndex = Math.floor(index / 2);
      const ring = RINGS[ringIndex];
      const direction = index % 2 === 0 ? 1 : -1;
      const angle =
        t * ring.speed * motion * direction + index * 1.9 + p * Math.PI * 1.4;
      node.position.set(
        Math.cos(angle) * ring.radius,
        0,
        Math.sin(angle) * ring.radius * ring.eccentricity,
      );
    });
  });

  return (
    <group rotation={[0.22, 0.1, -0.06]}>
      {rings.map(({ line, spec }, ringIndex) => (
        <group key={ringIndex} rotation={spec.tilt}>
          <primitive object={line} />
          {[0, 1].map((slot) => (
            <mesh
              key={slot}
              ref={(node) => {
                nodes.current[ringIndex * 2 + slot] = node;
              }}
            >
              <sphereGeometry args={[ringIndex === 0 ? 0.036 : 0.028, 12, 12]} />
              <meshBasicMaterial
                color={palette.edge}
                transparent
                opacity={palette.blending === 'additive' ? 0.95 : 0.68}
                blending={
                  palette.blending === 'additive'
                    ? THREE.AdditiveBlending
                    : THREE.NormalBlending
                }
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
