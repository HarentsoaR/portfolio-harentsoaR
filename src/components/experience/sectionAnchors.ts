/** Section boundaries expressed as fractions of the 3D journey (0 → 1).
 *  Measured at runtime from the real section anchors so the sculpture's
 *  states stay tied to the content, not to a hard-coded page length. */
export type SectionAnchors = {
  about: number;
  story: number;
  career: number;
};

export const DEFAULT_SECTION_ANCHORS: SectionAnchors = {
  about: 0.1,
  story: 0.5,
  career: 0.82,
};
