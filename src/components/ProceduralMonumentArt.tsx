import React, { useMemo } from 'react';
import { DEFAULT_PRINT_SETTINGS, MOROCCAN_GLAZES, PatternId } from '../geometry/types';
import { generateMosaic } from '../geometry/patterns';
import { polygonToSvgPath } from '../geometry/polygonOps';

interface ProceduralMonumentArtProps {
  patternId: PatternId;
  accentHex?: string;
  skyTop?: string;
  skyBottom?: string;
  variant?: 'fountain' | 'courtyard' | 'palace' | 'souk';
}

const glazeHex = new Map(MOROCCAN_GLAZES.map((g) => [g.id, g.hex]));

/**
 * 100% pure code-generated Moroccan architectural illustration (zero raster images!).
 * Combines real mathematical Zellige tessellations with Moorish horseshoe arches,
 * Sebka diamond lattice, hanging brass Fanous lanterns, and courtyard geometry.
 */
export const ProceduralMonumentArt: React.FC<ProceduralMonumentArtProps> = ({
  patternId,
  accentHex = '#c5933a',
  skyTop = '#102335',
  skyBottom = '#1d4363',
  variant = 'courtyard',
}) => {
  const mosaic = useMemo(
    () =>
      generateMosaic(patternId, {
        ...DEFAULT_PRINT_SETTINGS,
        cols: 3,
        rows: 2,
        cellSizeMm: 36,
      }),
    [patternId]
  );

  const uid = `proc-${patternId}-${variant}`;

  return (
    <svg
      viewBox="0 0 400 220"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
        <pattern id={`${uid}-sebka`} width="22" height="22" patternUnits="userSpaceOnUse">
          <path
            d="M 11 0 L 22 11 L 11 22 L 0 11 Z"
            fill="none"
            stroke="rgba(229, 198, 135, 0.22)"
            strokeWidth="0.9"
          />
        </pattern>
        <clipPath id={`${uid}-arch-clip`}>
          <path d="M 62 220 L 62 112 C 62 56, 128 24, 200 18 C 272 24, 338 56, 338 112 L 338 220 Z" />
        </clipPath>
      </defs>

      {/* Architectural Backdrop + Sebka Carved Stucco */}
      <rect x="0" y="0" width="400" height="220" fill={`url(#${uid}-sky)`} />
      <rect x="0" y="0" width="400" height="220" fill={`url(#${uid}-sebka)`} />

      {/* Live Mathematical Zellige Tessellation inside the Pointed Moorish Arch */}
      <g clipPath={`url(#${uid}-arch-clip)`}>
        <rect x="60" y="18" width="280" height="202" fill="#f2e9d8" />
        <g transform="translate(65, 58) scale(2.5)">
          {mosaic.tiles.map((t) => (
            <path
              key={t.id}
              d={polygonToSvgPath(t.polygon)}
              fill={glazeHex.get(t.defaultGlazeId) ?? '#1B4D7E'}
              stroke="#faf5eb"
              strokeWidth={0.35}
            />
          ))}
        </g>

        {/* Warm architectural shadow vignette at base */}
        <rect x="60" y="176" width="280" height="44" fill="rgba(16, 28, 42, 0.45)" />

        {/* Courtyard Water Basin / Fountain silhouette */}
        {variant !== 'souk' && (
          <g>
            <path
              d="M 152 198 L 248 198 L 236 216 L 164 216 Z"
              fill="#e8decb"
              stroke={accentHex}
              strokeWidth="1.3"
            />
            <line x1="200" y1="168" x2="200" y2="198" stroke="#7dd3e8" strokeWidth="1.6" strokeDasharray="3 2" />
            <ellipse cx="200" cy="198" rx="34" ry="4" fill="#258990" opacity="0.8" />
          </g>
        )}
      </g>

      {/* Pointed Moorish Horseshoe Arch Outer Framing */}
      <path
        d="M 62 220 L 62 112 C 62 56, 128 24, 200 18 C 272 24, 338 56, 338 112 L 338 220"
        fill="none"
        stroke={accentHex}
        strokeWidth="3.2"
      />
      <path
        d="M 52 220 L 52 108 C 52 46, 122 14, 200 8 C 278 14, 348 46, 348 108 L 348 220"
        fill="none"
        stroke="rgba(229, 198, 135, 0.55)"
        strokeWidth="1.2"
      />

      {/* Side Cedarwood Columns */}
      <rect x="26" y="34" width="16" height="186" fill="#2a1d15" stroke={accentHex} strokeWidth="1" />
      <rect x="358" y="34" width="16" height="186" fill="#2a1d15" stroke={accentHex} strokeWidth="1" />

      {/* Hanging Perforated Brass Fanous Lantern */}
      <g>
        <line x1="200" y1="0" x2="200" y2="48" stroke={accentHex} strokeWidth="1.5" />
        <polygon
          points="200,48 214,66 208,92 192,92 186,66"
          fill="#d4af37"
          fillOpacity="0.88"
          stroke="#fff3d1"
          strokeWidth="1.2"
        />
        <circle cx="200" cy="72" r="4.5" fill="#fff8df" />
      </g>

      {/* Top Cedarwood Eave Beam */}
      <rect x="0" y="0" width="400" height="10" fill="#2a1d15" stroke={accentHex} strokeWidth="0.8" />
    </svg>
  );
};
