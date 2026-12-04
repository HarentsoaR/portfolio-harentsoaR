'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import React, { Component, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '@/components/theme/ThemeProvider';

type Palette = {
  core: string;
  coreAlt: string;
  edge: string;
  ring: string;
  dust: string;
  key: string;
  rim: string;
};

const LIGHT: Palette = {
  core: '#1c2521',
  coreAlt: '#26332d',
  edge: '#4e8774',
  ring: '#2c5c4f',
  dust: '#6f9484',
  key: '#fff4e4',
  rim: '#4e8774',
};

const DARK: Palette = {
  core: '#242c28',
  coreAlt: '#2d3832',
  edge: '#a9ccbc',
  ring: '#a9ccbc',
  dust: '#8fb2a2',
  key: '#fff7ec',
  rim: '#a9ccbc',
};

type ProgressRef = { current: number };

/** Seven strata: the full-stack monolith. Assembled in the hero, it
 *  separates into floating layers as the page scrolls toward About. */
const PLATES = [
  { width: 1.82, depth: 1.02, x: 0.0, z: 0.0 },
  { width: 2.06, depth: 1.16, x: 0.05, z: -0.02 },
  { width: 2.3, depth: 1.3, x: -0.03, z: 0.02 },
  { width: 2.5, depth: 1.44, x: 0.03, z: 0.0 },
  { width: 2.3, depth: 1.3, x: -0.04, z: -0.02 },
  { width: 2.06, depth: 1.16, x: 0.04, z: 0.02 },
  { width: 1.82, depth: 1.02, x: 0.0, z: 0.0 },
];

const PLATE_HEIGHT = 0.26;
const PLATE_GAP = 0.26;

function roundedRectShape(width: number, depth: number, radius: number) {
  const shape = new THREE.Shape();
  const w = width / 2;
  const d = depth / 2;
  const r = Math.min(radius, w * 0.9, d * 0.9);

  shape.moveTo(-w + r, -d);
  shape.lineTo(w - r, -d);
  shape.quadraticCurveTo(w, -d, w, -d + r);
  shape.lineTo(w, d - r);
  shape.quadraticCurveTo(w, d, w - r, d);
  shape.lineTo(-w + r, d);
  shape.quadraticCurveTo(-w, d, -w, d - r);
  shape.lineTo(-w, -d + r);
  shape.quadraticCurveTo(-w, -d, -w + r, -d);

  return shape;
}

function buildPlate(width: number, depth: number) {
  const geometry = new THREE.ExtrudeGeometry(
    roundedRectShape(width, depth, Math.min(width, depth) * 0.2),
    {
      depth: PLATE_HEIGHT,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 3,
      curveSegments: 16,
    },
  );
  geometry.translate(0, 0, -PLATE_HEIGHT / 2);
  geometry.rotateX(-Math.PI / 2);
  geometry.computeVertexNormals();

  const edges = new THREE.EdgesGeometry(geometry, 28);
  return { geometry, edges };
}

/** Fine mineral dust drifting around the monolith. */
function Dust({ reduced, palette }: { reduced: boolean; palette: Palette }) {
  const points = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 800;
    const array = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 2.4 + Math.random() * 5.6;
      const theta = Math.random() * Math.PI * 2;
      array[i * 3] = Math.cos(theta) * radius;
      array[i * 3 + 1] = (Math.random() - 0.5) * 8;
      array[i * 3 + 2] = Math.sin(theta) * radius;
    }
    return array;
  }, []);

  useFrame((_, delta) => {
    if (!points.current || reduced) return;
    points.current.rotation.y += delta * 0.015;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.018}
        color={palette.dust}
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function Strata({
  reduced,
  palette,
  progressRef,
}: {
  reduced: boolean;
  palette: Palette;
  progressRef: ProgressRef;
}) {
  const root = useRef<THREE.Group>(null);
  const plateRefs = useRef<Array<THREE.Group | null>>([]);
  const spine = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const pointer = useRef({ x: 0, y: 0 });

  const plates = useMemo(
    () =>
      PLATES.map((plate, index) => ({
        ...plate,
        y: (index - (PLATES.length - 1) / 2) * (PLATE_HEIGHT + PLATE_GAP),
        ...buildPlate(plate.width, plate.depth),
      })),
    [],
  );

  useEffect(() => {
    if (reduced) return;
    const onMove = (event: MouseEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [reduced]);

  useFrame((state) => {
    const p = THREE.MathUtils.clamp(progressRef.current ?? 0, 0, 1);
    const t = state.clock.elapsedTime;

    if (root.current && !reduced) {
      root.current.rotation.y = THREE.MathUtils.lerp(
        root.current.rotation.y,
        0.5 + p * 0.85 + pointer.current.x * 0.24,
        0.06,
      );
      root.current.rotation.x = THREE.MathUtils.lerp(
        root.current.rotation.x,
        -0.02 + p * 0.16 - pointer.current.y * 0.1,
        0.06,
      );
      root.current.rotation.z = THREE.MathUtils.lerp(
        root.current.rotation.z,
        0.03 + p * 0.05,
        0.06,
      );
    }

    if (!reduced) {
      plateRefs.current.forEach((group, index) => {
        if (!group) return;
        const plate = plates[index];
        const spread = 1 + p * 0.92;
        group.position.x = THREE.MathUtils.lerp(
          group.position.x,
          plate.x + Math.sin(index * 1.7) * p * 0.17,
          0.08,
        );
        group.position.y = THREE.MathUtils.lerp(
          group.position.y,
          plate.y * spread + Math.sin(t * 0.6 + index) * 0.035,
          0.08,
        );
        group.position.z = THREE.MathUtils.lerp(
          group.position.z,
          plate.z + Math.cos(index * 1.2) * p * 0.15,
          0.08,
        );
        group.rotation.y = THREE.MathUtils.lerp(
          group.rotation.y,
          (index - (plates.length - 1) / 2) * p * -0.055,
          0.08,
        );
        group.rotation.z = THREE.MathUtils.lerp(
          group.rotation.z,
          Math.sin(index * 1.4) * p * 0.025,
          0.08,
        );
      });

      if (spine.current) {
        spine.current.scale.y = 1 + p * 0.5;
        const material = spine.current.material as THREE.MeshBasicMaterial;
        material.opacity = 0.1 + p * 0.24;
      }
      if (ringA.current) {
        ringA.current.rotation.z = t * 0.08;
        ringA.current.rotation.x = Math.PI / 2.25 + Math.sin(t * 0.22) * 0.12;
        ringA.current.rotation.y = p * 0.5;
      }
      if (ringB.current) {
        ringB.current.rotation.z = -t * 0.06;
        ringB.current.rotation.x = Math.PI / 2.9 + Math.cos(t * 0.18) * 0.1;
        ringB.current.rotation.y = -p * 0.4;
      }
    }

    // Gentle parallax of the camera itself, never enough to lose the object.
    if (!reduced) {
      state.camera.position.x = THREE.MathUtils.lerp(
        state.camera.position.x,
        pointer.current.x * 0.18,
        0.04,
      );
      state.camera.position.y = THREE.MathUtils.lerp(
        state.camera.position.y,
        -pointer.current.y * 0.12,
        0.04,
      );
      state.camera.lookAt(0, 0, 0);
    }
  });

  return (
    <group ref={root} rotation={[0.03, 0.5, 0.03]}>
      <pointLight position={[0, 0, 0]} color={palette.edge} intensity={5} distance={4.5} />

      <mesh ref={spine} visible>
        <cylinderGeometry args={[0.007, 0.007, 4.6, 8]} />
        <meshBasicMaterial color={palette.edge} transparent opacity={0.1} />
      </mesh>

      {plates.map((plate, index) => (
        <group
          key={index}
          ref={(node) => {
            plateRefs.current[index] = node;
          }}
          position={[plate.x, plate.y, plate.z]}
        >
          <mesh geometry={plate.geometry}>
            <meshStandardMaterial
              color={index % 2 === 0 ? palette.core : palette.coreAlt}
              metalness={0.62}
              roughness={0.32}
              emissive={palette.edge}
              emissiveIntensity={0.06}
            />
          </mesh>
          <lineSegments geometry={plate.edges}>
            <lineBasicMaterial color={palette.edge} transparent opacity={0.52} />
          </lineSegments>

          {/* Engraved accent line on the front edge */}
          <mesh position={[0, PLATE_HEIGHT / 2 + 0.002, plate.depth * 0.24]}>
            <boxGeometry args={[plate.width * 0.52, 0.004, 0.004]} />
            <meshBasicMaterial color={palette.edge} transparent opacity={0.55} />
          </mesh>

          {/* Data nodes on the sides of each stratum */}
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * (plate.width / 2 + 0.09), 0, 0]}
            >
              <sphereGeometry args={[0.022, 12, 12]} />
              <meshBasicMaterial color={palette.edge} transparent opacity={0.85} />
            </mesh>
          ))}
        </group>
      ))}

      <mesh ref={ringA} rotation={[Math.PI / 2.25, 0, 0]}>
        <torusGeometry args={[2.25, 0.008, 6, 180]} />
        <meshBasicMaterial color={palette.ring} transparent opacity={0.34} />
      </mesh>
      <mesh ref={ringB} rotation={[Math.PI / 2.9, 0.3, 0.4]}>
        <torusGeometry args={[2.9, 0.006, 6, 200]} />
        <meshBasicMaterial color={palette.edge} transparent opacity={0.16} />
      </mesh>

      <Dust reduced={reduced} palette={palette} />
    </group>
  );
}

function SceneContent({
  reduced,
  palette,
  progressRef,
}: {
  reduced: boolean;
  palette: Palette;
  progressRef: ProgressRef;
}) {
  return (
    <>
      <ambientLight intensity={0.75} color={palette.key} />
      <directionalLight position={[5, 7, 6]} intensity={2.6} color={palette.key} />
      <directionalLight position={[-6, 2, -4]} intensity={1.4} color={palette.rim} />
      <pointLight position={[2.5, -3.5, 4]} intensity={18} color={palette.edge} distance={18} />

      <Strata reduced={reduced} palette={palette} progressRef={progressRef} />
    </>
  );
}

class SceneErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

export default function HeroScene({
  reduced = false,
  progressRef,
}: {
  reduced?: boolean;
  progressRef: ProgressRef;
}) {
  const [webgl, setWebgl] = React.useState<boolean | null>(null);
  const { resolvedTheme } = useTheme();

  React.useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      setWebgl(
        Boolean(
          window.WebGLRenderingContext &&
            (canvas.getContext('webgl2') || canvas.getContext('webgl')),
        ),
      );
    } catch {
      setWebgl(false);
    }
  }, []);

  const palette = resolvedTheme === 'light' ? LIGHT : DARK;

  const fallback = (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <div className="animate-pulse-glow h-[42vmin] w-[42vmin] rounded-full bg-gradient-primary opacity-30 blur-3xl" />
      <div className="animate-float absolute h-[24vmin] w-[24vmin] rotate-45 rounded-[2rem] border border-accent/40 glass" />
    </div>
  );

  if (webgl === false) return fallback;
  if (webgl === null) return null;

  return (
    <SceneErrorBoundary fallback={fallback}>
      <Canvas
        camera={{ position: [0, 0, 9], fov: 38 }}
        dpr={[1, 1.5]}
        frameloop={reduced ? 'demand' : 'always'}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
      >
        <SceneContent reduced={reduced} palette={palette} progressRef={progressRef} />
      </Canvas>
    </SceneErrorBoundary>
  );
}
