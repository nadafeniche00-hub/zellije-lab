export interface Vec2 {
  x: number;
  y: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Triangle {
  a: Vec3;
  b: Vec3;
  c: Vec3;
}

export type TileRole = 'star' | 'cross' | 'octagon' | 'diamond' | 'hex' | 'petal' | 'center' | 'pentagon';

export interface FurmahTile {
  id: string;
  role: TileRole;
  roleLabel: string;
  arabicLabel: string;
  /** Exact CCW polygon in millimeters */
  polygon: Vec2[];
  centroid: Vec2;
  /** Default glaze ID for the traditional blueprint */
  defaultGlazeId: string;
  /** Grid coordinates for symmetry operations */
  gridX: number;
  gridY: number;
}

export interface MoroccanGlaze {
  id: string;
  name: string;
  arabicName: string;
  origin: string;
  hex: string;
  roughness: number;
  metalness: number;
}

export type PatternId =
  | 'khatam-salib'
  | 'sefrioui-octagon'
  | 'tafriza-hex'
  | 'm-khammas-cairo'
  | 'khatam-rosette';

export interface PatternDefinition {
  id: PatternId;
  name: string;
  arabicName: string;
  city: string;
  difficulty: 'Apprentice' | 'Journeyman' | 'Maâlem' | 'Royal Master';
  description: string;
  symmetry: string;
  defaultCellSizeMm: number;
  recommendedCols: number;
  recommendedRows: number;
}

export interface PrintSettings {
  /** Total mosaic width in mm (outer frame included) */
  cellSizeMm: number;
  cols: number;
  rows: number;
  /** XY clearance gap per edge between tile wall and mortar rib (mm) */
  clearanceMm: number;
  /** Glue-free snap-lock retention ridge protrusion on tile mid-wall (mm, 0 = loose drop-in, 0.08 = Bambu P1S snap-lock) */
  snapRidgeMm: number;
  /** Width of raised mortar rib between adjacent tile pockets (mm) */
  mortarRibWidthMm: number;
  /** Outer decorative frame border width (mm) */
  frameBorderMm: number;
  /** Total height of each tile (mm) */
  tileHeightMm: number;
  /** Top hand-cut maâlem bevel inset (mm) */
  topBevelMm: number;
  /** Top bevel vertical drop (mm) */
  topBevelHeightMm: number;
  /** Bottom elephant-foot chamfer inset (mm) */
  elephantFootMm: number;
  /** Backing tray solid floor thickness (mm) */
  trayBaseMm: number;
  /** Depth of the mortar pocket walls above the tray floor (mm) */
  trayPocketDepthMm: number;
  /** Spacing between tiles when exporting a flat print plate (mm) */
  plateSpacingMm: number;
}

export interface MosaicGeometry {
  patternId: PatternId;
  tiles: FurmahTile[];
  /** Inner tessellation area [0..innerWidth, 0..innerHeight] in mm */
  innerWidthMm: number;
  innerHeightMm: number;
  /** Full outer tray dimensions including decorative border in mm */
  outerWidthMm: number;
  outerHeightMm: number;
}

export const MOROCCAN_GLAZES: MoroccanGlaze[] = [
  {
    id: 'fez-cobalt',
    name: 'Fez Cobalt',
    arabicName: 'أزرق فاسي',
    origin: 'Fez',
    hex: '#1B4D7E',
    roughness: 0.25,
    metalness: 0.08,
  },
  {
    id: 'meknes-emerald',
    name: 'Meknes Emerald',
    arabicName: 'أخضر مكناسي',
    origin: 'Meknes',
    hex: '#1C6B53',
    roughness: 0.26,
    metalness: 0.06,
  },
  {
    id: 'tadelakt-ivory',
    name: 'Tadelakt Ivory',
    arabicName: 'أبيض تدلاكت',
    origin: 'Atlas',
    hex: '#F2E9D8',
    roughness: 0.35,
    metalness: 0.02,
  },
  {
    id: 'saffron-ochre',
    name: 'Saffron Ochre',
    arabicName: 'زعفران',
    origin: 'Taliouine',
    hex: '#C99332',
    roughness: 0.28,
    metalness: 0.14,
  },
  {
    id: 'marrakesh-terracotta',
    name: 'Marrakesh Clay',
    arabicName: 'طين مراكشي',
    origin: 'Marrakesh',
    hex: '#B84A2E',
    roughness: 0.38,
    metalness: 0.04,
  },
  {
    id: 'chefchaouen-teal',
    name: 'Chefchaouen Teal',
    arabicName: 'فيروزي شفشاون',
    origin: 'Chefchaouen',
    hex: '#258990',
    roughness: 0.24,
    metalness: 0.06,
  },
  {
    id: 'atlas-onyx',
    name: 'Atlas Onyx',
    arabicName: 'أسود أطلسي',
    origin: 'High Atlas',
    hex: '#1F262E',
    roughness: 0.22,
    metalness: 0.12,
  },
  {
    id: 'cedar-plum',
    name: 'Imperial Plum',
    arabicName: 'عنابي ملكي',
    origin: 'Tetouan',
    hex: '#6E2B44',
    roughness: 0.26,
    metalness: 0.08,
  },
];

export const DEFAULT_PRINT_SETTINGS: PrintSettings = {
  cellSizeMm: 44,
  cols: 3,
  rows: 3,
  clearanceMm: 0.15,
  snapRidgeMm: 0.08,
  mortarRibWidthMm: 1.2,
  frameBorderMm: 6,
  tileHeightMm: 4.4,
  topBevelMm: 0.45,
  topBevelHeightMm: 0.6,
  elephantFootMm: 0.3,
  trayBaseMm: 2.0,
  trayPocketDepthMm: 3.0,
  plateSpacingMm: 3.0,
};

export interface PlaPreset {
  id: string;
  label: string;
  nozzle: string;
  clearanceMm: number;
  snapRidgeMm: number;
  elephantFootMm: number;
  mortarRibWidthMm: number;
  description: string;
}

export const PLA_PRESETS: PlaPreset[] = [
  {
    id: 'bambu-p1s-snap',
    label: 'Bambu P1S Snap-Lock',
    nozzle: '0.4 mm',
    clearanceMm: 0.15,
    snapRidgeMm: 0.08,
    elephantFootMm: 0.3,
    mortarRibWidthMm: 1.2,
    description: 'Glue-free friction snap-lock tuned for Bambu Lab P1S (Recommended)',
  },
  {
    id: 'bambu-p1s-firm',
    label: 'Bambu P1S Permanent Lock',
    nozzle: '0.4 mm',
    clearanceMm: 0.13,
    snapRidgeMm: 0.11,
    elephantFootMm: 0.3,
    mortarRibWidthMm: 1.2,
    description: 'Firm thumb-press wall-mount hold with zero glue',
  },
  {
    id: 'easy-puzzle',
    label: 'Removable Puzzle Fit',
    nozzle: '0.4 mm',
    clearanceMm: 0.22,
    snapRidgeMm: 0.03,
    elephantFootMm: 0.35,
    mortarRibWidthMm: 1.2,
    description: 'Light detent click for repeatable puzzle play',
  },
  {
    id: 'nozzle-06',
    label: '0.6 mm Nozzle Snap',
    nozzle: '0.6 mm',
    clearanceMm: 0.24,
    snapRidgeMm: 0.09,
    elephantFootMm: 0.4,
    mortarRibWidthMm: 1.8,
    description: 'Glue-free snap-lock scaled for 0.6 mm nozzles',
  },
];
