import {
  FurmahTile,
  MosaicGeometry,
  PatternDefinition,
  PatternId,
  PrintSettings,
  TileRole,
  Vec2,
} from './types';
import { clipPolygonToRect, ensureCCW, polygonArea, polygonCentroid } from './polygonOps';

export const PATTERNS: PatternDefinition[] = [
  {
    id: 'khatam-salib',
    name: 'Khatam & Salib',
    arabicName: 'خاتم وصليب فاسي',
    city: 'Fez',
    difficulty: 'Apprentice',
    description:
      'The iconic Fez 8-pointed Rub el Hizb star interlocking with traditional Moroccan crosses.',
    symmetry: '8-fold Star & Cross',
    defaultCellSizeMm: 44,
    recommendedCols: 3,
    recommendedRows: 3,
  },
  {
    id: 'sefrioui-octagon',
    name: 'Sefrioui Octagon',
    arabicName: 'مثمن صفريوي',
    city: 'Meknes',
    difficulty: 'Apprentice',
    description:
      'Courtyard regular octagons paired with rotated diamond squares—bold, sturdy, and timeless.',
    symmetry: '4-fold Octagonal',
    defaultCellSizeMm: 40,
    recommendedCols: 3,
    recommendedRows: 3,
  },
  {
    id: 'tafriza-hex',
    name: 'Tafriza Soudassi',
    arabicName: 'سداسي شفشاون',
    city: 'Chefchaouen',
    difficulty: 'Journeyman',
    description:
      'Six-pointed Soudassi stars woven seamlessly with regular hexagons in Andalusian harmony.',
    symmetry: '6-fold Hexagonal',
    defaultCellSizeMm: 46,
    recommendedCols: 3,
    recommendedRows: 3,
  },
  {
    id: 'm-khammas-cairo',
    name: "M'khammas Ribbon",
    arabicName: 'مخمس مراكشي',
    city: 'Marrakesh',
    difficulty: 'Maâlem',
    description:
      'Interlocking North African pentagonal ribbons that create woven basket-like rhythm across the surface.',
    symmetry: '4-fold Pentagonal',
    defaultCellSizeMm: 44,
    recommendedCols: 3,
    recommendedRows: 3,
  },
  {
    id: 'khatam-rosette',
    name: 'Royal Khatam Rosette',
    arabicName: 'وردة الخاتم الملكي',
    city: 'Fez & Alhambra',
    difficulty: 'Royal Master',
    description:
      'Multi-family royal rosette combining 8-pointed Khatam stars, radiating Bettana petals, and jewel centers.',
    symmetry: '8-fold Triple Family',
    defaultCellSizeMm: 52,
    recommendedCols: 3,
    recommendedRows: 3,
  },
];

interface RawTile {
  role: TileRole;
  roleLabel: string;
  arabicLabel: string;
  polygon: Vec2[];
  defaultGlazeId: string;
  gridX: number;
  gridY: number;
}

const SQRT2 = Math.SQRT2;
const SQRT3 = Math.sqrt(3);

function makeKhatamStar(cx: number, cy: number, s: number): Vec2[] {
  // Exact Rub el Hizb 8-pointed star touching adjacent stars at ±0.5*s
  const half = 0.5 * s;
  const h = half / SQRT2; // 0.353553 * s
  const k = half - h; // 0.146447 * s
  const pts: Vec2[] = [
    { x: half, y: 0 },
    { x: h, y: k },
    { x: h, y: h },
    { x: k, y: h },
    { x: 0, y: half },
    { x: -k, y: h },
    { x: -h, y: h },
    { x: -h, y: k },
    { x: -half, y: 0 },
    { x: -h, y: -k },
    { x: -h, y: -h },
    { x: -k, y: -h },
    { x: 0, y: -half },
    { x: k, y: -h },
    { x: h, y: -h },
    { x: h, y: -k },
  ];
  return pts.map((p) => ({ x: cx + p.x, y: cy + p.y }));
}

function makeSalibCross(cx: number, cy: number, s: number): Vec2[] {
  // Exact complement of 4 Khatam stars around (cx, cy)
  const half = 0.5 * s;
  const h = half / SQRT2;
  const k = half - h; // 0.146447 * s
  const pts: Vec2[] = [
    { x: half, y: 0 },
    { x: h, y: k },
    { x: k, y: k },
    { x: k, y: h },
    { x: 0, y: half },
    { x: -k, y: h },
    { x: -k, y: k },
    { x: -h, y: k },
    { x: -half, y: 0 },
    { x: -h, y: -k },
    { x: -k, y: -k },
    { x: -k, y: -h },
    { x: 0, y: -half },
    { x: k, y: -h },
    { x: k, y: -k },
    { x: h, y: -k },
  ];
  return pts.map((p) => ({ x: cx + p.x, y: cy + p.y }));
}

function generateKhatamSalib(cols: number, rows: number, s: number): {
  raw: RawTile[];
  w: number;
  h: number;
} {
  const raw: RawTile[] = [];
  const w = cols * s;
  const h = rows * s;

  // Stars on grid intersections (offset by 0.5*s so full stars sit cleanly inside the frame)
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const cx = (gx + 0.5) * s;
      const cy = (gy + 0.5) * s;
      const glaze = (gx + gy) % 2 === 0 ? 'fez-cobalt' : 'meknes-emerald';
      raw.push({
        role: 'star',
        roleLabel: 'Khatam Star',
        arabicLabel: 'خاتم',
        polygon: makeKhatamStar(cx, cy, s),
        defaultGlazeId: glaze,
        gridX: gx,
        gridY: gy,
      });
    }
  }

  // Crosses at dual grid corners
  for (let gy = 0; gy <= rows; gy++) {
    for (let gx = 0; gx <= cols; gx++) {
      const cx = gx * s;
      const cy = gy * s;
      raw.push({
        role: 'cross',
        roleLabel: 'Salib Cross',
        arabicLabel: 'صليب',
        polygon: makeSalibCross(cx, cy, s),
        defaultGlazeId: 'tadelakt-ivory',
        gridX: gx,
        gridY: gy,
      });
    }
  }

  return { raw, w, h };
}

function generateSefriouiOctagon(cols: number, rows: number, s: number): {
  raw: RawTile[];
  w: number;
  h: number;
} {
  const raw: RawTile[] = [];
  const w = cols * s;
  const h = rows * s;
  const half = 0.5 * s;
  const a = half * (SQRT2 - 1); // half side length of regular octagon

  const octOffsets: Vec2[] = [
    { x: half, y: -a },
    { x: half, y: a },
    { x: a, y: half },
    { x: -a, y: half },
    { x: -half, y: a },
    { x: -half, y: -a },
    { x: -a, y: -half },
    { x: a, y: -half },
  ];

  const d = half - a; // half-diagonal of rotated square
  const diamondOffsets: Vec2[] = [
    { x: d, y: 0 },
    { x: 0, y: d },
    { x: -d, y: 0 },
    { x: 0, y: -d },
  ];

  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const cx = (gx + 0.5) * s;
      const cy = (gy + 0.5) * s;
      raw.push({
        role: 'octagon',
        roleLabel: "M'thammen Octagon",
        arabicLabel: 'مثمن',
        polygon: octOffsets.map((p) => ({ x: cx + p.x, y: cy + p.y })),
        defaultGlazeId: (gx + gy) % 2 === 0 ? 'tadelakt-ivory' : 'saffron-ochre',
        gridX: gx,
        gridY: gy,
      });
    }
  }

  for (let gy = 0; gy <= rows; gy++) {
    for (let gx = 0; gx <= cols; gx++) {
      const cx = gx * s;
      const cy = gy * s;
      raw.push({
        role: 'diamond',
        roleLabel: 'Almas Diamond',
        arabicLabel: 'معين',
        polygon: diamondOffsets.map((p) => ({ x: cx + p.x, y: cy + p.y })),
        defaultGlazeId: (gx + gy) % 2 === 0 ? 'meknes-emerald' : 'fez-cobalt',
        gridX: gx,
        gridY: gy,
      });
    }
  }

  return { raw, w, h };
}

function generateTafrizaHex(cols: number, rows: number, s: number): {
  raw: RawTile[];
  w: number;
  h: number;
} {
  // Exact 6-pointed Soudassi Star + Regular Hexagon tessellation
  // Triangular lattice: e1 = (s, 0), e2 = (s/2, s*sqrt(3)/2)
  const raw: RawTile[] = [];
  const rowH = (s * SQRT3) / 2;
  const w = cols * s;
  const h = rows * rowH;

  const rOuter = 0.5 * s;
  const rInner = rOuter / SQRT3;

  const makeHexStar = (cx: number, cy: number): Vec2[] => {
    const pts: Vec2[] = [];
    for (let k = 0; k < 12; k++) {
      const angle = (k * Math.PI) / 6;
      const r = k % 2 === 0 ? rOuter : rInner;
      pts.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    }
    return pts;
  };

  const makeDualHex = (cx: number, cy: number): Vec2[] => {
    const pts: Vec2[] = [];
    for (let k = 0; k < 6; k++) {
      const angle = (k * Math.PI) / 3 + Math.PI / 6;
      pts.push({ x: cx + rInner * Math.cos(angle), y: cy + rInner * Math.sin(angle) });
    }
    return pts;
  };

  for (let j = -1; j <= rows + 1; j++) {
    for (let i = -2; i <= cols + 2; i++) {
      const cx = i * s + (j * s) / 2;
      const cy = j * rowH;

      // 6-pointed star at lattice vertex
      raw.push({
        role: 'star',
        roleLabel: 'Soudassi Star',
        arabicLabel: 'سداسي',
        polygon: makeHexStar(cx, cy),
        defaultGlazeId: Math.abs(i + j) % 2 === 0 ? 'chefchaouen-teal' : 'fez-cobalt',
        gridX: i,
        gridY: j,
      });

      // Upward dual hexagon at (cx + s/2, cy + s*sqrt(3)/6)
      raw.push({
        role: 'hex',
        roleLabel: 'Soudassia Hex',
        arabicLabel: 'مسدس',
        polygon: makeDualHex(cx + s * 0.5, cy + (s * SQRT3) / 6),
        defaultGlazeId: 'tadelakt-ivory',
        gridX: i,
        gridY: j,
      });

      // Downward dual hexagon at (cx + s, cy + s*sqrt(3)/3)
      raw.push({
        role: 'hex',
        roleLabel: 'Soudassia Hex',
        arabicLabel: 'مسدس',
        polygon: makeDualHex(cx + s, cy + (s * SQRT3) / 3),
        defaultGlazeId: 'saffron-ochre',
        gridX: i,
        gridY: j,
      });
    }
  }

  return { raw, w, h };
}

function generateMkhammasCairo(cols: number, rows: number, s: number): {
  raw: RawTile[];
  w: number;
  h: number;
} {
  // Exact Cairo Pentagonal tiling (4 pentagons per 2x2-oriented cell)
  // On a square grid of cell size `half = s / 2`:
  // Each half-cell of size `u = s / 2` has a center ridge of half-length `a = 0.22 * u`
  // alternating horizontal (even i+j) and vertical (odd i+j).
  // Joining adjacent triangles across each cell edge forms exact convex Cairo pentagons!
  const raw: RawTile[] = [];
  const u = s * 0.6;
  const gCols = cols * 2;
  const gRows = rows * 2;
  const w = gCols * u;
  const h = gRows * u;
  const a = 0.23 * u;

  // For each vertical edge between cell (i-1, j) and cell (i, j) where (i+j) is odd:
  // Wait: let's construct pentagons directly from every edge!
  // For cell (i, j) covering [i*u, (i+1)*u] x [j*u, (j+1)*u]:
  // Center is (cx, cy) = ((i+0.5)*u, (j+0.5)*u).
  // If (i+j) is EVEN: ridge is HORIZONTAL from L=(cx-a, cy) to R=(cx+a, cy).
  //   - Left triangle:  (i*u, j*u), L, (i*u, (j+1)*u)
  //   - Right triangle: ((i+1)*u, (j+1)*u), R, ((i+1)*u, j*u)
  //   - Bottom trap:    (i*u, j*u), ((i+1)*u, j*u), R, L
  //   - Top trap:       ((i+1)*u, (j+1)*u), (i*u, (j+1)*u), L, R
  // If (i+j) is ODD: ridge is VERTICAL from B=(cx, cy-a) to T=(cx, cy+a).
  //   - Bottom triangle: (i*u, j*u), ((i+1)*u, j*u), B
  //   - Top triangle:    ((i+1)*u, (j+1)*u), (i*u, (j+1)*u), T
  //   - Left trap:       (i*u, (j+1)*u), (i*u, j*u), B, T
  //   - Right trap:      ((i+1)*u, j*u), ((i+1)*u, (j+1)*u), T, B
  // Notice: Every horizontal edge connects an EVEN trap with an ODD triangle -> exact 5-gon!
  // Every vertical edge connects an EVEN triangle with an ODD trap -> exact 5-gon!

  for (let j = 0; j <= gRows; j++) {
    for (let i = 0; i <= gCols; i++) {
      // Horizontal edge between (i, j-1) and (i, j), from (i*u, j*u) to ((i+1)*u, j*u)
      if (i < gCols) {
        const x0 = i * u;
        const x1 = (i + 1) * u;
        const y = j * u;
        const cx = x0 + 0.5 * u;
        if ((i + j) % 2 === 0) {
          // Cell (i, j) is EVEN (above: horizontal ridge), Cell (i, j-1) is ODD (below: vertical ridge)
          const poly: Vec2[] = [
            { x: x0, y },
            { x: cx, y: y - 0.5 * u + a }, // Top tip of cell (i, j-1)
            { x: x1, y },
            { x: cx + a, y: y + 0.5 * u }, // Right end of ridge in cell (i, j)
            { x: cx - a, y: y + 0.5 * u }, // Left end of ridge in cell (i, j)
          ];
          raw.push({
            role: 'pentagon',
            roleLabel: "M'khammas Tile",
            arabicLabel: 'مخمس',
            polygon: poly,
            defaultGlazeId: 'marrakesh-terracotta',
            gridX: i,
            gridY: j,
          });
        } else {
          // Cell (i, j) is ODD (above: vertical ridge), Cell (i, j-1) is EVEN (below: horizontal ridge)
          const poly: Vec2[] = [
            { x: x0, y },
            { x: cx - a, y: y - 0.5 * u },
            { x: cx + a, y: y - 0.5 * u },
            { x: x1, y },
            { x: cx, y: y + 0.5 * u - a },
          ];
          raw.push({
            role: 'pentagon',
            roleLabel: "M'khammas Tile",
            arabicLabel: 'مخمس',
            polygon: poly,
            defaultGlazeId: 'saffron-ochre',
            gridX: i,
            gridY: j,
          });
        }
      }

      // Vertical edge between (i-1, j) and (i, j), from (i*u, j*u) to (i*u, (j+1)*u)
      if (j < gRows) {
        const x = i * u;
        const y0 = j * u;
        const y1 = (j + 1) * u;
        const cy = y0 + 0.5 * u;
        if ((i + j) % 2 === 0) {
          // Cell (i, j) is EVEN (right: horizontal ridge), Cell (i-1, j) is ODD (left: vertical ridge)
          const poly: Vec2[] = [
            { x, y: y0 },
            { x: x + 0.5 * u - a, y: cy },
            { x, y: y1 },
            { x: x - 0.5 * u, y: cy + a },
            { x: x - 0.5 * u, y: cy - a },
          ];
          raw.push({
            role: 'pentagon',
            roleLabel: "M'khammas Tile",
            arabicLabel: 'مخمس',
            polygon: poly,
            defaultGlazeId: 'fez-cobalt',
            gridX: i,
            gridY: j,
          });
        } else {
          // Cell (i, j) is ODD (right: vertical ridge), Cell (i-1, j) is EVEN (left: horizontal ridge)
          const poly: Vec2[] = [
            { x, y: y0 },
            { x: x + 0.5 * u, y: cy - a },
            { x: x + 0.5 * u, y: cy + a },
            { x, y: y1 },
            { x: x - 0.5 * u + a, y: cy },
          ];
          raw.push({
            role: 'pentagon',
            roleLabel: "M'khammas Tile",
            arabicLabel: 'مخمس',
            polygon: poly,
            defaultGlazeId: 'tadelakt-ivory',
            gridX: i,
            gridY: j,
          });
        }
      }
    }
  }

  return { raw, w, h };
}

function generateKhatamRosette(cols: number, rows: number, s: number): {
  raw: RawTile[];
  w: number;
  h: number;
} {
  // Exact 3-family 8-fold Rosette: Khatam Stars + 4 Bettana Petals + Qalb Center Square
  const raw: RawTile[] = [];
  const w = cols * s;
  const h = rows * s;
  const half = 0.5 * s;
  const r = half / SQRT2;
  const k = half - r; // 0.146447 * s

  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const cx = (gx + 0.5) * s;
      const cy = (gy + 0.5) * s;
      raw.push({
        role: 'star',
        roleLabel: 'Khatam Star',
        arabicLabel: 'خاتم',
        polygon: makeKhatamStar(cx, cy, s),
        defaultGlazeId: (gx + gy) % 2 === 0 ? 'fez-cobalt' : 'cedar-plum',
        gridX: gx,
        gridY: gy,
      });
    }
  }

  for (let gy = 0; gy <= rows; gy++) {
    for (let gx = 0; gx <= cols; gx++) {
      const cx = gx * s;
      const cy = gy * s;

      // Center Qalb square
      raw.push({
        role: 'center',
        roleLabel: 'Qalb Jewel',
        arabicLabel: 'قلب',
        polygon: [
          { x: cx - k, y: cy - k },
          { x: cx + k, y: cy - k },
          { x: cx + k, y: cy + k },
          { x: cx - k, y: cy + k },
        ],
        defaultGlazeId: 'saffron-ochre',
        gridX: gx,
        gridY: gy,
      });

      // 4 radiating Bettana petals (East, North, West, South)
      const petals: Vec2[][] = [
        // East
        [
          { x: cx + k, y: cy - k },
          { x: cx + r, y: cy - k },
          { x: cx + half, y: cy },
          { x: cx + r, y: cy + k },
          { x: cx + k, y: cy + k },
        ],
        // North
        [
          { x: cx + k, y: cy + k },
          { x: cx + k, y: cy + r },
          { x: cx, y: cy + half },
          { x: cx - k, y: cy + r },
          { x: cx - k, y: cy + k },
        ],
        // West
        [
          { x: cx - k, y: cy + k },
          { x: cx - r, y: cy + k },
          { x: cx - half, y: cy },
          { x: cx - r, y: cy - k },
          { x: cx - k, y: cy - k },
        ],
        // South
        [
          { x: cx - k, y: cy - k },
          { x: cx - k, y: cy - r },
          { x: cx, y: cy - half },
          { x: cx + k, y: cy - r },
          { x: cx + k, y: cy - k },
        ],
      ];

      petals.forEach((poly, pIdx) => {
        raw.push({
          role: 'petal',
          roleLabel: 'Bettana Petal',
          arabicLabel: 'بطانة',
          polygon: poly,
          defaultGlazeId: pIdx % 2 === 0 ? 'tadelakt-ivory' : 'meknes-emerald',
          gridX: gx,
          gridY: gy,
        });
      });
    }
  }

  return { raw, w, h };
}

export function generateMosaic(patternId: PatternId, settings: PrintSettings): MosaicGeometry {
  const { cols, rows, cellSizeMm, frameBorderMm } = settings;
  let result: { raw: RawTile[]; w: number; h: number };

  switch (patternId) {
    case 'khatam-salib':
      result = generateKhatamSalib(cols, rows, cellSizeMm);
      break;
    case 'sefrioui-octagon':
      result = generateSefriouiOctagon(cols, rows, cellSizeMm);
      break;
    case 'tafriza-hex':
      result = generateTafrizaHex(cols, rows, cellSizeMm);
      break;
    case 'm-khammas-cairo':
      result = generateMkhammasCairo(cols, rows, cellSizeMm);
      break;
    case 'khatam-rosette':
      result = generateKhatamRosette(cols, rows, cellSizeMm);
      break;
  }

  const minTileArea = Math.max(12, cellSizeMm * cellSizeMm * 0.015);
  const tiles: FurmahTile[] = [];
  let idx = 0;

  for (const item of result.raw) {
    const clipped = clipPolygonToRect(item.polygon, 0, 0, result.w, result.h);
    if (clipped.length < 3) continue;
    if (polygonArea(clipped) < minTileArea) continue;
    const ccw = ensureCCW(clipped);
    tiles.push({
      id: `tile-${idx++}`,
      role: item.role,
      roleLabel: item.roleLabel,
      arabicLabel: item.arabicLabel,
      polygon: ccw,
      centroid: polygonCentroid(ccw),
      defaultGlazeId: item.defaultGlazeId,
      gridX: item.gridX,
      gridY: item.gridY,
    });
  }

  return {
    patternId,
    tiles,
    innerWidthMm: result.w,
    innerHeightMm: result.h,
    outerWidthMm: result.w + frameBorderMm * 2,
    outerHeightMm: result.h + frameBorderMm * 2,
  };
}
