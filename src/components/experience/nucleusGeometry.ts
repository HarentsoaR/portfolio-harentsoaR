import * as THREE from 'three';

/** Number of triangular plates: exactly the faces of a regular icosahedron. */
export const PLATE_COUNT = 20;
/** Radius of the assembled crystal. */
export const ASSEMBLED_RADIUS = 1.25;
/** Radii of the three astrolabe rings, shared with `OrbitalSystem`. */
export const PLATE_RING_RADII = [2.2, 2.95, 3.85] as const;

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export type PlateTransform = {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  scale: number;
};

export type RingPlateSpec = {
  radius: number;
  eccentricity: number;
  tilt: THREE.Quaternion;
  baseAngle: number;
  speed: number;
  scale: number;
};

const RING_FRAMES = [
  { tilt: new THREE.Euler(0.44, 0.16, 0.18), eccentricity: 0.94 },
  { tilt: new THREE.Euler(0.66, -0.36, 0.55), eccentricity: 0.92 },
  { tilt: new THREE.Euler(0.24, 0.52, -0.3), eccentricity: 0.88 },
];

function transform(
  position: THREE.Vector3,
  quaternion: THREE.Quaternion,
  scale: number,
): PlateTransform {
  return { position, quaternion, scale };
}

/**
 * A single beveled triangular plate, edge 1, centroid at the origin, lying in
 * local XY with +Z as the face normal. The bevel catches the key light so the
 * assembled shell reads as carved matter rather than flat cardboard.
 */
export function buildPlateGeometry() {
  const circumradius = 1 / Math.sqrt(3);
  const half = Math.sqrt(3) / 2;
  const shape = new THREE.Shape();
  shape.moveTo(0, circumradius);
  shape.lineTo(-circumradius * half, -circumradius / 2);
  shape.lineTo(circumradius * half, -circumradius / 2);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelOffset: 0,
    bevelSegments: 1,
    curveSegments: 1,
  });

  // Centre the slab on its own face plane. Keep the XY centroid where it is:
  // the assembly maths relies on it.
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  if (box) {
    geometry.translate(0, 0, -(box.min.z + box.max.z) / 2);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * The 20 faces of the assembled icosahedron, each expressed as the transform
 * that carries the plate geometry onto that face.
 */
export function buildAssembledTransforms(
  radius = ASSEMBLED_RADIUS,
): PlateTransform[] {
  const source = new THREE.IcosahedronGeometry(radius, 0);
  const position = source.getAttribute('position');
  const out: PlateTransform[] = [];

  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const centroid = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const xAxis = new THREE.Vector3();
  const yAxis = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const quaternion = new THREE.Quaternion();

  for (let i = 0; i < position.count; i += 3) {
    a.fromBufferAttribute(position, i);
    b.fromBufferAttribute(position, i + 1);
    c.fromBufferAttribute(position, i + 2);

    centroid.copy(a).add(b).add(c).divideScalar(3);
    normal.copy(centroid).normalize();
    // The plate's local +Y lands on a real vertex, so the facets meet exactly.
    yAxis.copy(a).sub(centroid).normalize();
    xAxis.crossVectors(yAxis, normal).normalize();
    matrix.makeBasis(xAxis, yAxis, normal);
    quaternion.setFromRotationMatrix(matrix);

    out.push(
      transform(
        centroid.clone(),
        quaternion.clone(),
        a.distanceTo(b) * 0.985,
      ),
    );
  }

  source.dispose();
  return out;
}

/** Unformed matter for the hero: a loose Fibonacci shell of tilted plates. */
export function buildScatterTransforms(): PlateTransform[] {
  const out: PlateTransform[] = [];
  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const euler = new THREE.Euler();

  for (let i = 0; i < PLATE_COUNT; i += 1) {
    const y = 1 - (i / (PLATE_COUNT - 1)) * 2;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * i;
    const radius = 2 + ((i * 7) % 9) * 0.06;

    position.set(Math.cos(theta) * ring, y, Math.sin(theta) * ring);
    position.multiplyScalar(radius);

    euler.set(i * 0.73, i * 1.31, i * 0.41);
    quaternion.setFromEuler(euler);

    out.push(
      transform(
        position.clone(),
        quaternion.clone(),
        0.6 + ((i * 5) % 7) * 0.03,
      ),
    );
  }
  return out;
}

/** The plates distributed on the same three inclined rings as the orbit lines. */
export function buildRingSpecs(): RingPlateSpec[] {
  const counts = [0, 0, 0];
  const specs: RingPlateSpec[] = [];

  for (let i = 0; i < PLATE_COUNT; i += 1) {
    counts[i % PLATE_RING_RADII.length] += 1;
  }

  const indexInRing = [0, 0, 0];
  const speed = [0.34, -0.26, 0.19];

  for (let i = 0; i < PLATE_COUNT; i += 1) {
    const ringIndex = i % PLATE_RING_RADII.length;
    const slot = indexInRing[ringIndex];
    indexInRing[ringIndex] += 1;
    const frame = RING_FRAMES[ringIndex];

    specs.push({
      radius: PLATE_RING_RADII[ringIndex],
      eccentricity: frame.eccentricity,
      tilt: new THREE.Quaternion().setFromEuler(frame.tilt),
      baseAngle: (slot / counts[ringIndex]) * Math.PI * 2 + ringIndex * 0.7,
      speed: speed[ringIndex],
      scale: 0.82 + (slot % 4) * 0.04,
    });
  }
  return specs;
}

/** Static initial ring layout (the runtime animates around each ring axis). */
export function buildRingTransforms(): PlateTransform[] {
  return buildRingSpecs().map((spec) => {
    const position = new THREE.Vector3(
      Math.cos(spec.baseAngle) * spec.radius,
      0,
      Math.sin(spec.baseAngle) * spec.radius * spec.eccentricity,
    );
    position.applyQuaternion(spec.tilt);

    return transform(
      position,
      spec.tilt.clone(),
      spec.scale,
    );
  });
}

/** The career star: each plate spirals into a burning corona around the core. */
export function buildCollapseTransforms(): PlateTransform[] {
  const out: PlateTransform[] = [];
  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const spiral = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < PLATE_COUNT; i += 1) {
    const y = 1 - (i / (PLATE_COUNT - 1)) * 2;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = spiral * i;
    const radius = 0.86 + ((i * 3) % 5) * 0.11;

    position.set(Math.cos(theta) * ring, y * 0.6, Math.sin(theta) * ring);
    position.multiplyScalar(radius);

    euler.set(i * 0.9, i * 1.7, i * 0.5);
    quaternion.setFromEuler(euler);

    out.push(
      transform(
        position.clone(),
        quaternion.clone(),
        0.16 + (i % 3) * 0.03,
      ),
    );
  }
  return out;
}
