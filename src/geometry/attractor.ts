import { FurmahTile, Vec2 } from './types';

export type AttractorFalloff = 'gaussian' | 'ripple' | 'linear';

export interface AttractorPoint {
  id: string;
  /** Normalized [0..1] x [0..1] inside the inner mosaic */
  u: number;
  v: number;
  strength: number; // -1.0 .. +1.0
  radius: number;   // 0.15 .. 0.90 (normalized)
}

export interface AttractorConfig {
  enabled: boolean;
  falloff: AttractorFalloff;
  /** Extra height modulation in mm (applied to 3D Preview & Bambu P1S STL!) */
  heightAmpMm: number;
  /** Chromatic gradient influence (0 = off, 1 = full gradient remap) */
  colorInfluence: boolean;
  /** Visual & printable extra inset aperture modulation (mm) */
  apertureAmpMm: number;
  points: AttractorPoint[];
}

export const DEFAULT_ATTRACTOR_CONFIG: AttractorConfig = {
  enabled: false,
  falloff: 'gaussian',
  heightAmpMm: 3.6,
  colorInfluence: true,
  apertureAmpMm: 0.4,
  points: [
    { id: 'att-1', u: 0.5, v: 0.5, strength: 1.0, radius: 0.45 },
  ],
};

/**
 * Evaluate scalar attractor field value in [0..1] at normalized coordinate (u, v).
 */
export function evaluateAttractorField(
  u: number,
  v: number,
  config: AttractorConfig
): number {
  if (!config.enabled || config.points.length === 0) return 0;

  let accum = 0;
  for (const pt of config.points) {
    const d = Math.hypot(u - pt.u, v - pt.v);
    const r = Math.max(0.08, pt.radius);
    let f = 0;

    if (config.falloff === 'gaussian') {
      f = Math.exp(-(d * d) / (2 * r * r * 0.35));
    } else if (config.falloff === 'ripple') {
      const env = Math.exp(-(d * d) / (2 * r * r * 0.7));
      f = 0.5 + 0.5 * Math.cos((d / r) * Math.PI * 3.0) * env;
    } else {
      f = Math.max(0, 1 - d / r);
    }
    accum += f * pt.strength;
  }

  return Math.max(0, Math.min(1, accum));
}

/**
 * Compute per-tile height multiplier / extra mm & aperture inset from the attractor field.
 */
export function evaluateTileAttractor(
  tile: FurmahTile,
  innerW: number,
  innerH: number,
  config: AttractorConfig
): {
  field: number;
  extraHeightMm: number;
  extraInsetMm: number;
  gradientGlazeId: string | null;
} {
  if (!config.enabled) {
    return { field: 0, extraHeightMm: 0, extraInsetMm: 0, gradientGlazeId: null };
  }
  const u = innerW > 1e-4 ? tile.centroid.x / innerW : 0.5;
  const v = innerH > 1e-4 ? tile.centroid.y / innerH : 0.5;
  const field = evaluateAttractorField(u, v, config);

  const extraHeightMm = field * config.heightAmpMm;
  const extraInsetMm = (1 - field) * config.apertureAmpMm;

  // Classic Moroccan chromatic gradient from deep indigo/cobalt -> teal -> emerald -> saffron -> ivory
  const GRADIENT = [
    'atlas-onyx',
    'fez-cobalt',
    'chefchaouen-teal',
    'meknes-emerald',
    'saffron-ochre',
    'tadelakt-ivory',
  ];
  const idx = Math.min(GRADIENT.length - 1, Math.floor(field * GRADIENT.length));
  return {
    field,
    extraHeightMm,
    extraInsetMm,
    gradientGlazeId: config.colorInfluence ? GRADIENT[idx] : null,
  };
}

export function attractorPointToMm(pt: AttractorPoint, innerW: number, innerH: number): Vec2 {
  return { x: pt.u * innerW, y: pt.v * innerH };
}
