import React, { useMemo, useState } from 'react';
import {
  FurmahTile,
  MOROCCAN_GLAZES,
  MoroccanGlaze,
  MosaicGeometry,
  PrintSettings,
} from '../geometry/types';
import { polygonToSvgPath } from '../geometry/polygonOps';
import { getTilePrintPolygon, getTrayPocketPolygon } from '../geometry/stlBuilder';

interface Canvas2DProps {
  mosaic: MosaicGeometry;
  settings: PrintSettings;
  tileColors: Record<string, string>;
  mode: 'atelier' | 'challenge';
  /** In challenge mode, which tiles have been correctly placed/glazed by the player */
  placedTileIds: Set<string>;
  showToleranceOverlay: boolean;
  showChallengeHints: boolean;
  onTileClick: (tile: FurmahTile) => void;
  trayColorHex: string;
  allGlazes?: MoroccanGlaze[];
}

export const Canvas2D: React.FC<Canvas2DProps> = ({
  mosaic,
  settings,
  tileColors,
  mode,
  placedTileIds,
  showToleranceOverlay,
  showChallengeHints,
  onTileClick,
  trayColorHex,
  allGlazes = MOROCCAN_GLAZES,
}) => {
  const glazeMap = useMemo(() => new Map(allGlazes.map((g) => [g.id, g])), [allGlazes]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isPointerDown, setIsPointerDown] = useState(false);

  const b = settings.frameBorderMm;
  const viewW = mosaic.outerWidthMm;
  const viewH = mosaic.outerHeightMm;

  const renderedTiles = useMemo(() => {
    return mosaic.tiles.map((tile) => {
      const pocketPoly = getTrayPocketPolygon(tile, settings) ?? tile.polygon;
      const printPoly = getTilePrintPolygon(tile, settings) ?? pocketPoly;
      return {
        tile,
        pocketPath: polygonToSvgPath(pocketPoly),
        printPath: polygonToSvgPath(printPoly),
      };
    });
  }, [mosaic, settings]);

  const hoveredTile = hoveredId ? mosaic.tiles.find((t) => t.id === hoveredId) : null;

  return (
    <div
      className="canvas-viewport"
      onPointerUp={() => setIsPointerDown(false)}
      onPointerLeave={() => {
        setIsPointerDown(false);
        setHoveredId(null);
      }}
    >
      <svg
        className="canvas-svg"
        viewBox={`-4 -4 ${viewW + 8} ${viewH + 8}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <filter id="tile-shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="0.5" stdDeviation="0.45" floodColor="#140d05" floodOpacity="0.28" />
          </filter>
          <linearGradient id="brass-frame" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d9b062" />
            <stop offset="50%" stopColor="#b9872e" />
            <stop offset="100%" stopColor="#8d6219" />
          </linearGradient>
        </defs>

        {/* Outer Backing Tray Body */}
        <rect
          x={0}
          y={0}
          width={viewW}
          height={viewH}
          rx={2.2}
          fill={trayColorHex}
          stroke="url(#brass-frame)"
          strokeWidth={1.1}
        />

        {/* Decorative Inner Brass Fillet */}
        <rect
          x={b * 0.48}
          y={b * 0.48}
          width={viewW - b * 0.96}
          height={viewH - b * 0.96}
          rx={1.2}
          fill="none"
          stroke="#c5933a"
          strokeOpacity={0.55}
          strokeWidth={0.45}
          strokeDasharray="1.8 1.2"
        />

        {/* Inner Mortar Field */}
        <g transform={`translate(${b}, ${b})`}>
          <rect
            x={0}
            y={0}
            width={mosaic.innerWidthMm}
            height={mosaic.innerHeightMm}
            fill={trayColorHex}
          />

          {renderedTiles.map(({ tile, pocketPath, printPath }) => {
            const targetGlazeId = tileColors[tile.id] ?? tile.defaultGlazeId;
            const glaze = glazeMap.get(targetGlazeId) ?? MOROCCAN_GLAZES[0];
            const isPlaced = mode === 'atelier' || placedTileIds.has(tile.id);
            const isHovered = hoveredId === tile.id;

            return (
              <g
                key={tile.id}
                onPointerDown={() => {
                  setIsPointerDown(true);
                  onTileClick(tile);
                }}
                onPointerEnter={() => {
                  setHoveredId(tile.id);
                  if (isPointerDown && mode === 'atelier') {
                    onTileClick(tile);
                  }
                }}
              >
                {/* Recessed Mortar Pocket Shadow */}
                <path
                  d={pocketPath}
                  fill="rgba(18, 15, 11, 0.22)"
                  stroke={showToleranceOverlay ? '#1c6b53' : 'rgba(18, 15, 11, 0.14)'}
                  strokeWidth={showToleranceOverlay ? 0.28 : 0.15}
                />

                {/* Printable Tolerance-Fit Furmah Tile */}
                {isPlaced ? (
                  <path
                    d={printPath}
                    className="tile-poly"
                    fill={glaze.hex}
                    stroke={
                      showToleranceOverlay
                        ? '#e5c687'
                        : isHovered
                        ? '#fff8ea'
                        : 'rgba(255, 250, 240, 0.42)'
                    }
                    strokeWidth={showToleranceOverlay ? 0.26 : isHovered ? 0.5 : 0.24}
                    filter="url(#tile-shadow)"
                  />
                ) : (
                  /* Unplaced Pocket in Maâlem Challenge Mode */
                  <path
                    d={printPath}
                    className="tile-poly"
                    fill={showChallengeHints ? glaze.hex : 'rgba(245, 237, 224, 0.35)'}
                    fillOpacity={showChallengeHints ? 0.26 : 0.5}
                    stroke={isHovered ? '#c5933a' : 'rgba(19, 41, 61, 0.32)'}
                    strokeWidth={isHovered ? 0.55 : 0.28}
                    strokeDasharray="1.4 0.9"
                  />
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Floating Tile Inspector Chip */}
      {hoveredTile && (
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            background: 'rgba(19, 41, 61, 0.88)',
            color: '#fbf7ef',
            padding: '6px 11px',
            borderRadius: 9,
            fontSize: '0.75rem',
            border: '1px solid rgba(229, 198, 135, 0.4)',
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <strong>{hoveredTile.roleLabel}</strong>
          <span className="font-arabic" style={{ color: '#e5c687', fontSize: '0.88rem' }}>
            {hoveredTile.arabicLabel}
          </span>
          <span style={{ opacity: 0.72 }}>
            · {settings.clearanceMm.toFixed(2)} mm gap · +{settings.snapRidgeMm.toFixed(2)} mm lock
          </span>
        </div>
      )}
    </div>
  );
};
