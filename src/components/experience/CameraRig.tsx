'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useMemo } from 'react';
import type { MutableRefObject } from 'react';
import * as THREE from 'three';
import type { SectionAnchors } from './sectionAnchors';

type Keyframe = {
  at: number;
  pos: [number, number, number];
  lift: number;
};

/**
 * The camera is the narrator: it starts far, drifts toward the nucleus while
 * the story chapters scroll, swings across the orbital plane, then retreats
 * as the journey hands over to the next section.
 */
const KEYFRAMES: Keyframe[] = [
  { at: 0, pos: [0.15, 0.18, 11.4], lift: 0.05 },
  { at: 0.26, pos: [-1.1, 0.62, 10.1], lift: 0.12 },
  { at: 0.52, pos: [1.1, -0.32, 9.3], lift: -0.05 },
  { at: 0.76, pos: [-0.65, 0.42, 10.2], lift: 0.1 },
  { at: 1, pos: [0.25, 0.12, 12.4], lift: 0.02 },
];

function smoothstep(value: number) {
  return value * value * (3 - 2 * value);
}

function sampleCamera(p: number) {
  let index = 0;
  while (index < KEYFRAMES.length - 2 && p > KEYFRAMES[index + 1].at) {
    index += 1;
  }
  const from = KEYFRAMES[index];
  const to = KEYFRAMES[index + 1];
  const span = Math.max(0.0001, to.at - from.at);
  const local = smoothstep(THREE.MathUtils.clamp((p - from.at) / span, 0, 1));

  return {
    x: THREE.MathUtils.lerp(from.pos[0], to.pos[0], local),
    y: THREE.MathUtils.lerp(from.pos[1], to.pos[1], local),
    z: THREE.MathUtils.lerp(from.pos[2], to.pos[2], local),
    lift: THREE.MathUtils.lerp(from.lift, to.lift, local),
  };
}

type CameraRigProps = {
  progressRef: MutableRefObject<number>;
  sectionsRef: MutableRefObject<SectionAnchors>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  reduced: boolean;
};

export function CameraRig({
  progressRef,
  sectionsRef,
  pointerRef,
  reduced,
}: CameraRigProps) {
  const { camera, size } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);
  const smoothPointer = useMemo(() => new THREE.Vector2(), []);
  const aspect = size.width / Math.max(1, size.height);

  useFrame((state, delta) => {
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const framed = sampleCamera(p);
    const dt = Math.min(delta, 0.1);
    const { about, story: storyStart, career } = sectionsRef.current;

    // The nucleus slides to the right edge while the chapters own the page,
    // then returns for the final approach.
    const edge =
      THREE.MathUtils.smoothstep(p, about - 0.05, about + 0.05) *
      (1 - THREE.MathUtils.smoothstep(p, storyStart - 0.04, storyStart + 0.06));
    const baseFocus = aspect >= 1.55 ? -2.15 : aspect >= 1.15 ? -1.5 : -0.3;
    // Story chapters: the astrolabe settles into the empty lower-right corner
    // so the reading column stays entirely clear.
    const story =
      THREE.MathUtils.smoothstep(p, storyStart, storyStart + 0.1) *
      (1 - THREE.MathUtils.smoothstep(p, career - 0.06, career + 0.04));
    const storyX = story * (aspect >= 1.55 ? 2 : 1.5);
    const storyY = story * 1.05;
    const focusX = baseFocus - edge * 1.15 - storyX;

    // Scroll and cursor share the same short response time: the scene must
    // feel attached to the hand, not dragged behind it.
    const follow = reduced ? 1 : 1 - Math.exp(-12 * dt);
    const pointerFollow = reduced ? 1 : 1 - Math.exp(-14 * dt);
    const rawX = reduced ? 0 : pointerRef.current.x;
    const rawY = reduced ? 0 : pointerRef.current.y;
    smoothPointer.x = THREE.MathUtils.lerp(smoothPointer.x, rawX, pointerFollow);
    smoothPointer.y = THREE.MathUtils.lerp(smoothPointer.y, rawY, pointerFollow);

    const px = smoothPointer.x;
    const py = smoothPointer.y;

    camera.position.x = THREE.MathUtils.lerp(
      camera.position.x,
      framed.x - px * 0.55,
      follow,
    );
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      framed.y + py * 0.36,
      follow,
    );
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, framed.z, follow);

    target.set(
      focusX + px * 0.18,
      framed.lift + storyY - py * 0.12,
      0,
    );
    camera.lookAt(target);

    if (!reduced) {
      const t = state.clock.elapsedTime;
      camera.rotateZ(
        Math.sin(p * Math.PI) * 0.018 +
          Math.sin(t * 0.21) * 0.004 +
          px * 0.01,
      );
    }
  });

  return null;
}
