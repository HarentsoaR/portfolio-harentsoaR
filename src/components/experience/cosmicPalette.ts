/**
 * Two renderings of the same object: a carved sage nucleus on paper by day,
 * a luminous core in deep graphite by night. Every colour comes from the
 * Ink & Linen tokens in DESIGN.md — no second hue is introduced.
 */
export type CosmicPalette = {
  core: string;
  coreAlt: string;
  edge: string;
  ring: string;
  dust: string;
  halo: string;
  key: string;
  ambient: number;
  keyIntensity: number;
  rimIntensity: number;
  edgeIntensity: number;
  emissive: number;
  ringOpacity: number;
  dustOpacity: number;
  dustSize: number;
  haloOpacity: number;
  blending: 'additive' | 'normal';
};

export const COSMIC_LIGHT: CosmicPalette = {
  core: '#e0e4d8',
  coreAlt: '#d2d9ca',
  edge: '#255246',
  ring: '#2c5c4f',
  dust: '#3f705f',
  halo: '#5b8a79',
  key: '#fffaf0',
  ambient: 0.95,
  keyIntensity: 2.6,
  rimIntensity: 1.1,
  edgeIntensity: 0.5,
  emissive: 0.03,
  ringOpacity: 0.4,
  dustOpacity: 0.26,
  dustSize: 2.2,
  haloOpacity: 0.09,
  blending: 'normal',
};

export const COSMIC_DARK: CosmicPalette = {
  core: '#141b17',
  coreAlt: '#1a241f',
  edge: '#bfe3d5',
  ring: '#cfe3d9',
  dust: '#c6e6d8',
  halo: '#a9ccbc',
  key: '#fff7ec',
  ambient: 0.3,
  keyIntensity: 1.15,
  rimIntensity: 2.4,
  edgeIntensity: 30,
  emissive: 0.2,
  ringOpacity: 0.5,
  dustOpacity: 0.45,
  dustSize: 2.4,
  haloOpacity: 0.38,
  blending: 'additive',
};
