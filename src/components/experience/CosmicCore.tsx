'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import * as THREE from 'three';
import type { CosmicPalette } from './cosmicPalette';
import {
  ASSEMBLED_RADIUS,
  PLATE_COUNT,
  buildAssembledTransforms,
  buildCollapseTransforms,
  buildPlateGeometry,
  buildRingSpecs,
  buildScatterTransforms,
} from './nucleusGeometry';
import type { PlateTransform } from './nucleusGeometry';
import type { SectionAnchors } from './sectionAnchors';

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

const UP = new THREE.Vector3(0, 1, 0);

/** Progress of the shape parameter m across its four states. */
function readWeights(m: number, out: Float32Array) {
  const clamped = THREE.MathUtils.clamp(m, 0, 3);
  const segment = Math.min(2, Math.floor(clamped));
  const local = clamped - segment;
  const eased = local * local * (3 - 2 * local);

  out[0] = 0;
  out[1] = 0;
  out[2] = 0;
  out[3] = 0;
  out[segment] = 1 - eased;
  out[segment + 1] = eased;
}

type CosmicCoreProps = {
  palette: CosmicPalette;
  progressRef: MutableRefObject<number>;
  sectionsRef: MutableRefObject<SectionAnchors>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  reduced: boolean;
};

export function CosmicCore({
  palette,
  progressRef,
  sectionsRef,
  pointerRef,
  reduced,
}: CosmicCoreProps) {
  const root = useRef<THREE.Group>(null);
  const plateField = useRef<THREE.InstancedMesh>(null);
  const nucleus = useRef<THREE.Mesh>(null);
  const nucleusGlow = useRef<THREE.Mesh>(null);
  const crystalEdges = useRef<THREE.LineSegments>(null);
  const halo = useRef<THREE.Mesh>(null);
  const { size } = useThree();
  const compact = size.width < 1200;

  const plateGeometry = useMemo(buildPlateGeometry, []);
  const assembled = useMemo(() => buildAssembledTransforms(ASSEMBLED_RADIUS), []);
  const scatter = useMemo(buildScatterTransforms, []);
  const collapse = useMemo(buildCollapseTransforms, []);
  const ringSpecs = useMemo(buildRingSpecs, []);

  const edgeGeometry = useMemo(() => {
    const source = new THREE.IcosahedronGeometry(ASSEMBLED_RADIUS, 0);
    const edges = new THREE.EdgesGeometry(source, 1);
    source.dispose();
    return edges;
  }, []);

  const plateMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        flatShading: true,
        metalness: 0.45,
        roughness: 0.3,
        emissive: new THREE.Color(palette.edge),
        emissiveIntensity: palette.emissive,
      }),
    // Colours are synced in the palette effect; the material is built once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const workA = useMemo<PlateTransform>(
    () => ({
      position: new THREE.Vector3(),
      quaternion: new THREE.Quaternion(),
      scale: 1,
    }),
    [],
  );
  const workB = useMemo<PlateTransform>(
    () => ({
      position: new THREE.Vector3(),
      quaternion: new THREE.Quaternion(),
      scale: 1,
    }),
    [],
  );
  const finalPosition = useMemo(() => new THREE.Vector3(), []);
  const finalQuaternion = useMemo(() => new THREE.Quaternion(), []);
  const tmpQuaternion = useMemo(() => new THREE.Quaternion(), []);
  const tmpEuler = useMemo(() => new THREE.Euler(), []);
  const ringRadial = useMemo(() => new THREE.Vector3(), []);
  const ringTangent = useMemo(() => new THREE.Vector3(), []);
  const ringX = useMemo(() => new THREE.Vector3(), []);
  const ringLocal = useMemo(() => new THREE.Vector3(), []);
  const basis = useMemo(() => new THREE.Matrix4(), []);
  const plateColorA = useMemo(() => new THREE.Color(), []);
  const plateColorB = useMemo(() => new THREE.Color(), []);
  const weights = useMemo(() => new Float32Array(4), []);

  const haloUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(palette.halo) },
      uOpacity: { value: palette.haloOpacity },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const glowUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(palette.halo) },
      uOpacity: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    haloUniforms.uColor.value.set(palette.halo);
    glowUniforms.uColor.value.set(palette.halo);
  }, [glowUniforms, haloUniforms, palette.halo]);

  // Palette + plate colours.
  useEffect(() => {
    plateMaterial.emissive.set(palette.edge);
    plateMaterial.emissiveIntensity = palette.emissive;
    plateMaterial.metalness = palette.blending === 'additive' ? 0.45 : 0.4;
    plateMaterial.roughness = palette.blending === 'additive' ? 0.3 : 0.36;
    plateMaterial.needsUpdate = true;

    plateColorA.set(palette.core);
    plateColorB.set(palette.coreAlt);
    const mesh = plateField.current;
    if (mesh) {
      for (let i = 0; i < PLATE_COUNT; i += 1) {
        mesh.setColorAt(i, i % 3 === 0 ? plateColorA : plateColorB);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }, [palette, plateMaterial, plateColorA, plateColorB]);

  useEffect(
    () => () => {
      plateGeometry.dispose();
      edgeGeometry.dispose();
      plateMaterial.dispose();
    },
    [plateGeometry, edgeGeometry, plateMaterial],
  );

  /** Writes the transform of plate `index` in state `stateIndex` (0–3). */
  const writeState = (
    stateIndex: number,
    index: number,
    out: PlateTransform,
    t: number,
    motion: number,
    storySpread: number,
  ) => {
    if (stateIndex === 0) {
      // Unformed matter: a loose shell slowly turning around its axis.
      const base = scatter[index];
      const angle = t * 0.12 * motion + index * 0.35;
      out.position.copy(base.position).applyAxisAngle(UP, angle);
      out.position.y += Math.sin(t * 0.5 + index) * 0.08 * motion;
      tmpEuler.set(t * 0.18 * motion + index, t * 0.12 * motion, index * 0.2);
      out.quaternion
        .copy(base.quaternion)
        .multiply(tmpQuaternion.setFromEuler(tmpEuler));
      out.scale = base.scale * (1 + Math.sin(t * 0.8 + index) * 0.04 * motion);
      return;
    }

    if (stateIndex === 1) {
      // The assembled crystal: each plate holds its own face.
      const base = assembled[index];
      out.position.copy(base.position);
      out.quaternion.copy(base.quaternion);
      out.scale = base.scale * (1 + Math.sin(t * 1.2 + index * 0.4) * 0.006 * motion);
      return;
    }

    if (stateIndex === 2) {
      // The astrolabe: plates ride the three inclined rings.
      const spec = ringSpecs[index];
      const angle =
        spec.baseAngle + t * spec.speed * motion + storySpread * Math.PI * 0.6;
      const radius = spec.radius * (1 + storySpread * 0.07);

      ringLocal.set(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius * spec.eccentricity,
      );
      ringRadial.set(Math.cos(angle), 0, Math.sin(angle)).normalize();
      ringTangent.set(-ringRadial.z, 0, ringRadial.x);
      ringX.crossVectors(ringTangent, ringRadial).normalize();

      basis.makeBasis(ringX, ringTangent, ringRadial);
      out.position.copy(ringLocal).applyQuaternion(spec.tilt);
      out.quaternion
        .copy(spec.tilt)
        .multiply(tmpQuaternion.setFromRotationMatrix(basis));
      out.scale = spec.scale * (1 + storySpread * 0.08);
      return;
    }

    // Collapse: the plates spiral into a tiny, dense crown.
    const base = collapse[index];
    const angle = t * 0.34 * motion + index * 0.6;
    out.position.copy(base.position).applyAxisAngle(UP, angle);
    out.quaternion.copy(base.quaternion);
    out.scale = base.scale * (1 + Math.sin(t * 2 + index) * 0.12 * motion);
  };

  useFrame((state, delta) => {
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.1);
    const motion = reduced ? 0 : 1;
    const pointer = reduced ? { x: 0, y: 0 } : pointerRef.current;
    const { about, story: storyStart, career } = sectionsRef.current;

    // m 0 = scatter (hero), 1 = crystal (about), 2 = rings (story),
    // 3 = collapse (career). Each transition is anchored to a real section.
    const m =
      THREE.MathUtils.smoothstep(p, about - 0.055, about - 0.005) +
      THREE.MathUtils.smoothstep(p, storyStart - 0.02, storyStart + 0.06) +
      THREE.MathUtils.smoothstep(p, career - 0.02, career + 0.05);
    readWeights(m, weights);

    const inAbout =
      THREE.MathUtils.smoothstep(p, about - 0.03, about + 0.03) *
      (1 - THREE.MathUtils.smoothstep(p, storyStart - 0.02, storyStart + 0.05));
    const inStory =
      THREE.MathUtils.smoothstep(p, storyStart - 0.02, storyStart + 0.05) *
      (1 - THREE.MathUtils.smoothstep(p, career - 0.02, career + 0.05));
    const inCareer = THREE.MathUtils.smoothstep(
      p,
      career - 0.02,
      career + 0.05,
    );

    const storySpan = Math.max(0.0001, career - storyStart);
    const storyLocal = THREE.MathUtils.clamp((p - storyStart) / storySpan, 0, 1);
    const storySpread = inStory * storyLocal;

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
        inAbout * (0.56 + (compact ? 0.16 : 0)) -
        inStory * (compact ? 0.24 : 0.12) -
        inCareer * 0.16 +
        weights[3] * 0.05;
      const lift = inAbout * (1.42 + (compact ? 0.6 : 0)) + inCareer * 0.9;

      root.current.scale.setScalar(
        THREE.MathUtils.lerp(root.current.scale.x, beat * shrink, damp),
      );
      root.current.position.y = THREE.MathUtils.lerp(
        root.current.position.y,
        lift,
        damp,
      );
    }

    if (crystalEdges.current) {
      const edgeMaterial = crystalEdges.current.material as THREE.LineBasicMaterial;
      const base = palette.blending === 'additive' ? 0.95 : 0.9;
      edgeMaterial.opacity = base * weights[1];
    }

    if (nucleus.current) {
      const material = nucleus.current.material as THREE.MeshStandardMaterial;
      const flare =
        weights[0] * 0.9 +
        weights[1] * 0.36 +
        weights[2] * 0.66 +
        weights[3] * 1.5;
      const pulse = 1 + Math.sin(t * 1.6) * 0.02 * motion;
      nucleus.current.scale.setScalar(flare * pulse);
      material.emissiveIntensity =
        palette.emissive * (0.5 + weights[3] * 5 + weights[2] * 0.6);
    }

    if (nucleusGlow.current) {
      const flare =
        weights[0] * 2.2 +
        weights[1] * 0.7 +
        weights[2] * 1.8 +
        weights[3] * 4.4;
      nucleusGlow.current.scale.setScalar(flare);
      nucleusGlow.current.quaternion.copy(state.camera.quaternion);
      glowUniforms.uOpacity.value =
        (palette.blending === 'additive' ? 0.32 : 0.12) *
        (0.45 + weights[3] * 1.35 + weights[2] * 0.3);
    }

    if (plateField.current) {
      for (let i = 0; i < PLATE_COUNT; i += 1) {
        // A short per-plate delay makes the shell assemble in sequence
        // instead of snapping all at once.
        const plateM = THREE.MathUtils.clamp(
          m - (i / (PLATE_COUNT - 1)) * 0.16,
          0,
          3,
        );
        const segment = Math.min(2, Math.floor(plateM));
        const local = plateM - segment;
        const eased = local * local * (3 - 2 * local);

        writeState(segment, i, workA, t, motion, storySpread);
        writeState(segment + 1, i, workB, t, motion, storySpread);

        finalPosition.lerpVectors(workA.position, workB.position, eased);
        finalQuaternion.slerpQuaternions(
          workA.quaternion,
          workB.quaternion,
          eased,
        );
        // Scale lives on the instance matrix, not on the shared geometry.
        dummy.position.copy(finalPosition);
        dummy.quaternion.copy(finalQuaternion);
        dummy.scale.setScalar(THREE.MathUtils.lerp(workA.scale, workB.scale, eased));
        dummy.updateMatrix();
        plateField.current.setMatrixAt(i, dummy.matrix);
      }
      plateField.current.instanceMatrix.needsUpdate = true;
    }

    if (halo.current) {
      halo.current.quaternion.copy(state.camera.quaternion);
      haloUniforms.uOpacity.value =
        (palette.haloOpacity +
          p * palette.haloOpacity * 0.8 +
          weights[3] * palette.haloOpacity * 0.9) *
        (0.92 + Math.sin(t * 0.9) * 0.08 * motion);
    }

    // A whisper of parallax on the sculpture itself keeps it alive under the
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
        ref={plateField}
        args={[plateGeometry, plateMaterial, PLATE_COUNT]}
        frustumCulled={false}
      />

      <lineSegments ref={crystalEdges} geometry={edgeGeometry}>
        <lineBasicMaterial
          color={palette.edge}
          transparent
          opacity={0}
          blending={blending}
          depthWrite={false}
        />
      </lineSegments>

      <mesh ref={nucleus}>
        <icosahedronGeometry args={[0.52, 1]} />
        <meshStandardMaterial
          color={palette.coreAlt}
          metalness={0.3}
          roughness={0.24}
          emissive={palette.edge}
          emissiveIntensity={palette.emissive}
          flatShading
        />
      </mesh>

      <mesh ref={nucleusGlow} renderOrder={-1}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          uniforms={glowUniforms}
          vertexShader={HALO_VERTEX}
          fragmentShader={HALO_FRAGMENT}
          transparent
          depthWrite={false}
          depthTest={false}
          blending={blending}
        />
      </mesh>
    </group>
  );
}
