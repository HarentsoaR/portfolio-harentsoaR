'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import * as THREE from 'three';
import type { CosmicPalette } from './cosmicPalette';

/** The heart of the journey: a faceted crystal sheathed in its own broken
 *  shell. As the visitor travels, the shell opens into three concentric
 *  rings — the nucleus becomes an astrolabe, then a galaxy. */
const SHARD_COUNT = 42;
const CRYSTAL_RADIUS = 1.1;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const ORBIT_BANDS = [1.5, 2.0, 2.55];

type ShardSpec = {
  direction: THREE.Vector3;
  shellRadius: number;
  orbitRadius: number;
  phase: number;
  speed: number;
  verticalBias: number;
  spin: THREE.Vector3;
  size: number;
};

function buildShards(): ShardSpec[] {
  const shards: ShardSpec[] = [];
  for (let i = 0; i < SHARD_COUNT; i += 1) {
    // A flattened wrap around the crystal rather than a sphere: the shards
    // read as a fractured outer shell, never as random debris.
    const y = (i / (SHARD_COUNT - 1) - 0.5) * 1.05;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * i;
    const direction = new THREE.Vector3(
      Math.cos(theta) * ring,
      y,
      Math.sin(theta) * ring,
    ).normalize();

    const band = i % ORBIT_BANDS.length;

    shards.push({
      direction,
      shellRadius: 1.26 + ((i * 7) % 9) * 0.045,
      orbitRadius: ORBIT_BANDS[band] + ((i * 5) % 7) * 0.035,
      phase: i * 0.61,
      speed: 0.18 + ((i * 5) % 8) * 0.032,
      verticalBias: 0.4 + ((i * 3) % 5) * 0.05,
      spin: new THREE.Vector3(
        0.12 + ((i * 2) % 5) * 0.035,
        0.16 + ((i * 3) % 4) * 0.04,
        0.08 + ((i * 7) % 6) * 0.02,
      ),
      size: 0.34 + ((i * 5) % 7) * 0.05,
    });
  }
  return shards;
}

const HALO_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HALO_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - vec2(0.5)) * 2.0;
    float a = smoothstep(1.0, 0.0, d);
    a = pow(a, 3.0);
    gl_FragColor = vec4(uColor, a * uOpacity);
  }
`;

type CosmicCoreProps = {
  palette: CosmicPalette;
  progressRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  reduced: boolean;
};

export function CosmicCore({
  palette,
  progressRef,
  pointerRef,
  reduced,
}: CosmicCoreProps) {
  const root = useRef<THREE.Group>(null);
  const shardField = useRef<THREE.InstancedMesh>(null);
  const crystal = useRef<THREE.Mesh>(null);
  const crystalEdges = useRef<THREE.LineSegments>(null);
  const halo = useRef<THREE.Mesh>(null);
  const { size } = useThree();
  const compact = size.width < 1200;

  const shards = useMemo(buildShards, []);

  const crystalGeometry = useMemo(() => {
    const geometry = new THREE.IcosahedronGeometry(CRYSTAL_RADIUS, 0);
    geometry.scale(1, 1.08, 1);
    return geometry;
  }, []);

  const edgeGeometry = useMemo(
    () => new THREE.EdgesGeometry(crystalGeometry, 12),
    [crystalGeometry],
  );

  const shardGeometry = useMemo(() => new THREE.OctahedronGeometry(0.17, 0), []);

  const shardMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        flatShading: true,
        metalness: 0.5,
        roughness: 0.32,
        emissive: new THREE.Color(palette.edge),
        emissiveIntensity: palette.emissive,
      }),
    // Colours are synced below; the instance is created once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const localPoint = useMemo(() => new THREE.Vector3(), []);
  const discPoint = useMemo(() => new THREE.Vector3(), []);
  const shardColorA = useMemo(() => new THREE.Color(), []);
  const shardColorB = useMemo(() => new THREE.Color(), []);

  const haloUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(palette.halo) },
      uOpacity: { value: palette.haloOpacity },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    haloUniforms.uColor.value.set(palette.halo);
  }, [haloUniforms, palette.halo]);

  // Palette + glyph colours for the shard cloud.
  useEffect(() => {
    const material = shardMaterial;
    material.emissive.set(palette.edge);
    material.emissiveIntensity = palette.emissive;
    material.metalness = palette.blending === 'additive' ? 0.45 : 0.4;
    material.roughness = palette.blending === 'additive' ? 0.3 : 0.36;
    material.needsUpdate = true;

    shardColorA.set(palette.core);
    shardColorB.set(palette.coreAlt);
    const mesh = shardField.current;
    if (mesh) {
      for (let i = 0; i < SHARD_COUNT; i += 1) {
        mesh.setColorAt(i, i % 3 === 0 ? shardColorA : shardColorB);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }, [palette, shardMaterial, shardColorA, shardColorB]);

  useEffect(
    () => () => {
      crystalGeometry.dispose();
      edgeGeometry.dispose();
      shardGeometry.dispose();
      shardMaterial.dispose();
    },
    [crystalGeometry, edgeGeometry, shardGeometry, shardMaterial],
  );

  useFrame((state, delta) => {
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.1);
    const motion = reduced ? 0 : 1;
    const pointer = reduced ? { x: 0, y: 0 } : pointerRef.current;

    // Chapters: the nucleus yields to About's profile list, then opens wide
    // for the story and recedes before the career timeline.
    const profile =
      THREE.MathUtils.smoothstep(p, 0.06, 0.13) *
      (1 - THREE.MathUtils.smoothstep(p, 0.48, 0.55));
    const exit =
      THREE.MathUtils.smoothstep(p, 0.78, 0.86) *
      (1 - THREE.MathUtils.smoothstep(p, 0.94, 1));
    // The story chapters need their column back: the core steps aside and
    // tightens while its rings keep widening.
    const story =
      THREE.MathUtils.smoothstep(p, 0.5, 0.6) *
      (1 - THREE.MathUtils.smoothstep(p, 0.76, 0.86));

    const damp = reduced ? 1 : 1 - Math.exp(-7 * dt);
    const pointerDamp = reduced ? 1 : 1 - Math.exp(-16 * dt);

    if (root.current) {
      // Direct time-driven spin, no accumulated lag: scroll only biases it.
      root.current.rotation.y =
        0.35 + p * 0.9 + t * 0.11 * motion + pointer.x * 0.22;
      root.current.rotation.x =
        0.05 + p * 0.12 + Math.sin(t * 0.24) * 0.035 * motion - pointer.y * 0.14;

      const beat = 1 + Math.sin(t * 1.1) * 0.008 * motion;
      const shrink =
        1 -
        profile * (0.56 + (compact ? 0.16 : 0)) -
        exit * 0.6 -
        story * (compact ? 0.24 : 0.12);
      const lift = profile * (1.42 + (compact ? 0.6 : 0)) + exit * 1.35;

      root.current.scale.setScalar(
        THREE.MathUtils.lerp(root.current.scale.x, beat * shrink, damp),
      );
      root.current.position.y = THREE.MathUtils.lerp(
        root.current.position.y,
        lift,
        damp,
      );
    }

    if (crystal.current && crystalEdges.current) {
      const crystalSpin = t * 0.16 * motion;
      crystal.current.rotation.y = crystalSpin + p * 0.8;
      crystal.current.rotation.x = 0.16 + Math.sin(t * 0.32) * 0.06 * motion;
      crystalEdges.current.rotation.copy(crystal.current.rotation);
      const pulse = 1 + Math.sin(t * 1.6) * 0.014 * motion;
      crystal.current.scale.setScalar(pulse);
      crystalEdges.current.scale.setScalar(pulse * 1.002);
    }

    if (shardField.current) {
      // 0 = a tight shell around the crystal, 1 = a wide orbiting galaxy.
      const disperse = THREE.MathUtils.smoothstep(p, 0.02, 0.46);
      const galaxy = THREE.MathUtils.smoothstep(p, 0.32, 0.76);
      const tilt = 0.16 + galaxy * 0.65;
      shardField.current.rotation.x =
        THREE.MathUtils.lerp(shardField.current.rotation.x, tilt, damp);
      shardField.current.rotation.y = t * 0.055 * motion + p * 0.55;
      shardField.current.rotation.z = Math.sin(t * 0.16) * 0.04 * motion;

      for (let i = 0; i < SHARD_COUNT; i += 1) {
        const shard = shards[i];
        const radius = THREE.MathUtils.lerp(
          shard.shellRadius,
          shard.orbitRadius,
          disperse,
        );
        const angle = shard.phase + t * shard.speed * motion * (0.7 + p * 0.8);

        localPoint.copy(shard.direction).multiplyScalar(radius);
        discPoint.set(
          Math.cos(angle) * radius * 1.18,
          shard.direction.y * radius * 0.12 * shard.verticalBias,
          Math.sin(angle) * radius,
        );

        localPoint.lerp(discPoint, galaxy * 0.88);
        localPoint.y +=
          Math.sin(t * 0.4 + shard.phase) * 0.06 * (1 - galaxy * 0.8) * motion;

        dummy.position.copy(localPoint);
        dummy.rotation.set(
          t * shard.spin.x * motion + shard.phase,
          t * shard.spin.y * motion + shard.phase * 0.7,
          t * shard.spin.z * motion,
        );
        dummy.scale.setScalar(
          shard.size *
            THREE.MathUtils.lerp(0.85, 1.15, disperse) *
            (1 - exit * 0.4) *
            (compact ? 0.9 : 1),
        );
        dummy.updateMatrix();
        shardField.current.setMatrixAt(i, dummy.matrix);
      }
      shardField.current.instanceMatrix.needsUpdate = true;
    }

    if (halo.current) {
      halo.current.quaternion.copy(state.camera.quaternion);
      haloUniforms.uOpacity.value =
        (palette.haloOpacity + p * palette.haloOpacity * 0.8) *
        (0.92 + Math.sin(t * 0.9) * 0.08 * motion);
    }

    // A whisper of parallax on the crystal itself keeps it alive under the
    // cursor without fighting the camera rig.
    if (root.current && !reduced) {
      root.current.position.x = THREE.MathUtils.lerp(
        root.current.position.x,
        pointer.x * 0.09,
        pointerDamp,
      );
      root.current.position.z = THREE.MathUtils.lerp(
        root.current.position.z,
        -pointer.y * 0.06,
        pointerDamp,
      );
    }
  });

  const blending =
    palette.blending === 'additive' ? THREE.AdditiveBlending : THREE.NormalBlending;
  const edgeOpacity = palette.blending === 'additive' ? 0.85 : 0.5;

  return (
    <group ref={root} rotation={[0.05, 0.35, 0.02]}>
      <mesh ref={halo} position={[0, 0, -1.1]} renderOrder={-1}>
        <planeGeometry args={[7.4, 7.4]} />
        <shaderMaterial
          uniforms={haloUniforms}
          vertexShader={HALO_VERTEX}
          fragmentShader={HALO_FRAGMENT}
          transparent
          depthWrite={false}
          depthTest={false}
          blending={blending}
        />
      </mesh>

      <instancedMesh
        ref={shardField}
        args={[shardGeometry, shardMaterial, SHARD_COUNT]}
        frustumCulled={false}
      />

      <mesh ref={crystal} geometry={crystalGeometry}>
        <meshStandardMaterial
          color={palette.core}
          metalness={0.32}
          roughness={0.22}
          emissive={palette.edge}
          emissiveIntensity={palette.emissive * 0.8}
          flatShading
        />
      </mesh>
      <lineSegments ref={crystalEdges} geometry={edgeGeometry}>
        <lineBasicMaterial
          color={palette.edge}
          transparent
          opacity={edgeOpacity}
          blending={blending}
          depthWrite={false}
        />
      </lineSegments>

      <mesh scale={1.03}>
        <icosahedronGeometry args={[CRYSTAL_RADIUS, 1]} />
        <meshBasicMaterial
          color={palette.halo}
          transparent
          opacity={palette.blending === 'additive' ? 0.14 : 0.07}
          blending={blending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
