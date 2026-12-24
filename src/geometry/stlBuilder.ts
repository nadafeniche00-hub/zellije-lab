import { FurmahTile, MosaicGeometry, PrintSettings, Triangle, Vec2, Vec3 } from './types';
import { insetPolygon, polygonArea, polygonBounds, triangulatePolygon } from './polygonOps';

/**
 * Helper to create a closed lofted ring between two congruent polygons at z0 and z1.
 * Both rings must be CCW and have the same vertex count.
 */
function addSideBand(
  tris: Triangle[],
  lower: Vec2[],
  z0: number,
  upper: Vec2[],
  z1: number
): void {
  const n = lower.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const a: Vec3 = { x: lower[i].x, y: lower[i].y, z: z0 };
    const b: Vec3 = { x: lower[j].x, y: lower[j].y, z: z0 };
    const c: Vec3 = { x: upper[j].x, y: upper[j].y, z: z1 };
    const d: Vec3 = { x: upper[i].x, y: upper[i].y, z: z1 };
    tris.push({ a, b, c });
    tris.push({ a, b: c, c: d });
  }
}

function addHorizontalCap(
  tris: Triangle[],
  poly: Vec2[],
  z: number,
  facingUp: boolean
): void {
  const indices = triangulatePolygon(poly);
  for (const [i0, i1, i2] of indices) {
    const p0: Vec3 = { x: poly[i0].x, y: poly[i0].y, z };
    const p1: Vec3 = { x: poly[i1].x, y: poly[i1].y, z };
    const p2: Vec3 = { x: poly[i2].x, y: poly[i2].y, z };
    if (facingUp) {
      tris.push({ a: p0, b: p1, c: p2 });
    } else {
      tris.push({ a: p0, b: p2, c: p1 });
    }
  }
}

/**
 * Compute the printable tile base polygon (shrunk by half mortar rib + XY clearance).
 */
export function getTilePrintPolygon(tile: FurmahTile, settings: PrintSettings): Vec2[] | null {
  const totalInset = settings.mortarRibWidthMm * 0.5 + settings.clearanceMm;
  return insetPolygon(tile.polygon, totalInset);
}

/**
 * Compute the pocket cavity polygon inside the backing tray (shrunk by half mortar rib only).
 */
export function getTrayPocketPolygon(tile: FurmahTile, settings: PrintSettings): Vec2[] | null {
  const ribHalf = settings.mortarRibWidthMm * 0.5;
  return insetPolygon(tile.polygon, ribHalf);
}

/**
 * Build a watertight 3D PLA solid for a single Furmah tile with Glue-Free Snap-Lock:
 * - Bottom elephant-foot lead-in chamfer (0 -> 0.45 mm)
 * - Lower alignment band (0.45 mm -> snapZ0)
 * - Glue-free micro snap-lock retention bead (flares outward by snapRidgeMm so the 1.2mm PLA
 *   mortar ribs flex elastically and grip the tile without glue!)
 * - Upper wall -> Traditional hand-cut maâlem top bevel
 */
export function buildTileSolid(
  tile: FurmahTile,
  settings: PrintSettings,
  offsetX = 0,
  offsetY = 0,
  offsetZ = 0,
  extraHeightMm = 0
): Triangle[] {
  const mainPoly = getTilePrintPolygon(tile, settings);
  if (!mainPoly || mainPoly.length < 3) return [];

  const shift = (poly: Vec2[]) => poly.map((p) => ({ x: p.x + offsetX, y: p.y + offsetY }));
  const shiftedMain = shift(mainPoly);

  const h = Math.max(1.4, settings.tileHeightMm + extraHeightMm);
  const efHeight = settings.elephantFootMm > 0.01 ? Math.min(0.45, h * 0.18) : 0;
  const topBevH = settings.topBevelMm > 0.01 ? Math.min(settings.topBevelHeightMm, h * 0.32) : 0;

  const bottomPolyRaw =
    efHeight > 0 ? insetPolygon(mainPoly, settings.elephantFootMm) : mainPoly;
  const topPolyRaw = topBevH > 0 ? insetPolygon(mainPoly, settings.topBevelMm) : mainPoly;

  // Glue-free snap-lock ridge polygon: slightly larger than mainPoly (reduced inset by snapRidgeMm)
  const snapInset = Math.max(
    settings.mortarRibWidthMm * 0.5 + 0.02,
    settings.mortarRibWidthMm * 0.5 + settings.clearanceMm - settings.snapRidgeMm
  );
  const snapPolyRaw =
    settings.snapRidgeMm > 0.005 ? insetPolygon(tile.polygon, snapInset) : null;

  // Only apply bevel/snap rings if vertex count matches cleanly (preserves 100% manifold quads)
  const useBottomChamfer =
    efHeight > 0 && bottomPolyRaw !== null && bottomPolyRaw.length === mainPoly.length;
  const useTopBevel =
    topBevH > 0 && topPolyRaw !== null && topPolyRaw.length === mainPoly.length;
  const useSnapRidge =
    settings.snapRidgeMm > 0.005 &&
    snapPolyRaw !== null &&
    snapPolyRaw.length === mainPoly.length &&
    h >= 2.4;

  const bottomRing = useBottomChamfer ? shift(bottomPolyRaw!) : shiftedMain;
  const topRing = useTopBevel ? shift(topPolyRaw!) : shiftedMain;
  const snapRing = useSnapRidge ? shift(snapPolyRaw!) : shiftedMain;

  const tris: Triangle[] = [];

  // Bottom cap (facing down)
  addHorizontalCap(tris, bottomRing, offsetZ, false);

  let zCurr = offsetZ;
  let ringCurr = bottomRing;

  if (useBottomChamfer) {
    const zNext = offsetZ + efHeight;
    addSideBand(tris, ringCurr, zCurr, shiftedMain, zNext);
    zCurr = zNext;
    ringCurr = shiftedMain;
  }

  const zTopWall = offsetZ + h - (useTopBevel ? topBevH : 0);

  if (useSnapRidge) {
    // Place the gentle 45-degree-printable retention bead at mid-pocket height
    const pocketMid = Math.min(zTopWall - 0.6, offsetZ + Math.max(efHeight + 0.45, settings.trayPocketDepthMm * 0.55));
    const ridgeHalfH = 0.45;
    const zRidgeStart = Math.max(zCurr + 0.15, pocketMid - ridgeHalfH);
    const zRidgePeak = pocketMid;
    const zRidgeEnd = Math.min(zTopWall - 0.15, pocketMid + ridgeHalfH);

    if (zRidgeStart > zCurr + 1e-4) {
      addSideBand(tris, ringCurr, zCurr, shiftedMain, zRidgeStart);
      zCurr = zRidgeStart;
      ringCurr = shiftedMain;
    }
    addSideBand(tris, ringCurr, zCurr, snapRing, zRidgePeak);
    addSideBand(tris, snapRing, zRidgePeak, shiftedMain, zRidgeEnd);
    zCurr = zRidgeEnd;
    ringCurr = shiftedMain;
  }

  if (zTopWall > zCurr + 1e-4) {
    addSideBand(tris, ringCurr, zCurr, shiftedMain, zTopWall);
    zCurr = zTopWall;
    ringCurr = shiftedMain;
  }

  if (useTopBevel) {
    const zTop = offsetZ + h;
    addSideBand(tris, ringCurr, zCurr, topRing, zTop);
    addHorizontalCap(tris, topRing, zTop, true);
  } else {
    addHorizontalCap(tris, ringCurr, zCurr, true);
  }

  return tris;
}

/**
 * Helper to build a watertight axis-aligned 3D box [x0..x1, y0..y1, z0..z1].
 */
function addBox(
  tris: Triangle[],
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number
): void {
  const rect: Vec2[] = [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ];
  addHorizontalCap(tris, rect, z0, false);
  addSideBand(tris, rect, z0, rect, z1);
  addHorizontalCap(tris, rect, z1, true);
}

/**
 * Build a watertight extruded ring wall between an outer polygon (tile boundary)
 * and an inner polygon (pocket cavity). Because both polygons share exact topology
 * for every furmah tile, their union forms the exact mortar lattice ribs!
 */
function addMortarRim(
  tris: Triangle[],
  outerCCW: Vec2[],
  innerCCW: Vec2[],
  z0: number,
  z1: number
): void {
  const n = outerCCW.length;
  if (innerCCW.length !== n) return;

  // Outer vertical wall (outward normal)
  addSideBand(tris, outerCCW, z0, outerCCW, z1);

  // Inner vertical wall (inward normal -> reverse winding)
  const innerCW = [...innerCCW].reverse();
  addSideBand(tris, innerCW, z0, innerCW, z1);

  // Top & bottom flat annular faces (quads between outer[i]..outer[j] and inner[i]..inner[j])
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const o0: Vec3 = { x: outerCCW[i].x, y: outerCCW[i].y, z: z1 };
    const o1: Vec3 = { x: outerCCW[j].x, y: outerCCW[j].y, z: z1 };
    const i1: Vec3 = { x: innerCCW[j].x, y: innerCCW[j].y, z: z1 };
    const i0: Vec3 = { x: innerCCW[i].x, y: innerCCW[i].y, z: z1 };
    // Top annular cap (facing up)
    tris.push({ a: o0, b: o1, c: i1 });
    tris.push({ a: o0, b: i1, c: i0 });

    const bo0: Vec3 = { x: outerCCW[i].x, y: outerCCW[i].y, z: z0 };
    const bo1: Vec3 = { x: outerCCW[j].x, y: outerCCW[j].y, z: z0 };
    const bi1: Vec3 = { x: innerCCW[j].x, y: innerCCW[j].y, z: z0 };
    const bi0: Vec3 = { x: innerCCW[i].x, y: innerCCW[i].y, z: z0 };
    // Bottom annular cap (facing down, seated on tray floor)
    tris.push({ a: bo0, b: bi1, c: bo1 });
    tris.push({ a: bo0, b: bi0, c: bi1 });
  }
}

/**
 * Build the complete matching Backing Tray / Mortar Frame solid:
 * 1. Solid rectangular baseplate (0 -> trayBaseMm)
 * 2. Raised outer frame border walls (trayBaseMm -> trayBaseMm + trayPocketDepthMm)
 * 3. Raised mortar lattice ribs around every tile pocket (exact drop-in pockets!)
 */
export function buildBackingTraySolid(
  mosaic: MosaicGeometry,
  settings: PrintSettings
): Triangle[] {
  const tris: Triangle[] = [];
  const b = settings.frameBorderMm;
  const w = mosaic.innerWidthMm;
  const h = mosaic.innerHeightMm;
  const zBase = settings.trayBaseMm;
  const zTop = zBase + settings.trayPocketDepthMm;

  // 1. Solid baseplate covering [-b..w+b, -b..h+b], shifted to [0..outerW, 0..outerH]
  addBox(tris, 0, 0, 0, w + 2 * b, h + 2 * b, zBase);

  // 2. Four raised perimeter frame walls (overlapping cleanly by 0.05mm into base)
  const zWallStart = Math.max(0, zBase - 0.05);
  // Bottom border wall
  addBox(tris, 0, 0, zWallStart, w + 2 * b, b, zTop);
  // Top border wall
  addBox(tris, 0, h + b, zWallStart, w + 2 * b, h + 2 * b, zTop);
  // Left border wall
  addBox(tris, 0, b, zWallStart, b, h + b, zTop);
  // Right border wall
  addBox(tris, w + b, b, zWallStart, w + 2 * b, h + b, zTop);

  // 3. Raised mortar lattice ribs around every tile pocket
  for (const tile of mosaic.tiles) {
    const pocket = getTrayPocketPolygon(tile, settings);
    if (!pocket || pocket.length !== tile.polygon.length) continue;

    const outerShifted = tile.polygon.map((p) => ({ x: p.x + b, y: p.y + b }));
    const innerShifted = pocket.map((p) => ({ x: p.x + b, y: p.y + b }));
    addMortarRim(tris, outerShifted, innerShifted, zWallStart, zTop);
  }

  return tris;
}

/**
 * Pack a list of tiles neatly onto a flat 3D print bed (Z = 0) with configurable spacing.
 */
export function buildTilePlateSolid(
  tiles: FurmahTile[],
  settings: PrintSettings,
  extraHeights?: Record<string, number>
): Triangle[] {
  const tris: Triangle[] = [];
  const gap = Math.max(1.5, settings.plateSpacingMm);
  const maxRowWidth = 230; // Comfortably fits Bambu Lab P1S 256x256mm bed

  let cursorX = 0;
  let cursorY = 0;
  let rowHeight = 0;

  for (const tile of tiles) {
    const printPoly = getTilePrintPolygon(tile, settings);
    if (!printPoly) continue;
    const bounds = polygonBounds(printPoly);
    if (cursorX > 0 && cursorX + bounds.width > maxRowWidth) {
      cursorX = 0;
      cursorY += rowHeight + gap;
      rowHeight = 0;
    }

    const ox = cursorX - bounds.minX;
    const oy = cursorY - bounds.minY;
    const extraH = extraHeights?.[tile.id] ?? 0;
    const tileTris = buildTileSolid(tile, settings, ox, oy, 0, extraH);
    for (const t of tileTris) tris.push(t);

    cursorX += bounds.width + gap;
    if (bounds.height > rowHeight) rowHeight = bounds.height;
  }

  return tris;
}

/**
 * Build a 10-minute PLA Tolerance Calibration Test Pair:
 * Takes up to 2 representative tiles (e.g. primary star + secondary connector),
 * places a mini matching backing tray pocket next to the 2 loose tiles on the same plate.
 */
export function buildToleranceTestPairSolid(
  mosaic: MosaicGeometry,
  settings: PrintSettings
): Triangle[] {
  // Pick 2 representative tiles with different roles closest to the center
  const centerX = mosaic.innerWidthMm * 0.5;
  const centerY = mosaic.innerHeightMm * 0.5;
  const sorted = [...mosaic.tiles].sort((a, b) => {
    const da = Math.hypot(a.centroid.x - centerX, a.centroid.y - centerY);
    const db = Math.hypot(b.centroid.x - centerX, b.centroid.y - centerY);
    return da - db;
  });

  const picked: FurmahTile[] = [];
  for (const t of sorted) {
    if (picked.length === 0) {
      picked.push(t);
    } else if (picked.length === 1 && t.role !== picked[0].role) {
      picked.push(t);
      break;
    }
  }
  if (picked.length < 2 && sorted.length >= 2) {
    picked.push(sorted[1]);
  }
  if (picked.length === 0) return [];

  const tris: Triangle[] = [];
  const gap = 5;
  let cursorX = 0;

  // Mini tray pockets for each picked tile + the matching loose tile right above it
  for (const tile of picked) {
    const bounds = polygonBounds(tile.polygon);
    const pad = 4;
    const trayW = bounds.width + pad * 2;
    const trayH = bounds.height + pad * 2;
    const ox = cursorX + pad - bounds.minX;
    const oy = pad - bounds.minY;

    // Mini tray base
    addBox(tris, cursorX, 0, 0, cursorX + trayW, trayH, settings.trayBaseMm);

    // Pocket rim + surrounding solid collar
    const pocket = getTrayPocketPolygon(tile, settings);
    if (pocket && pocket.length === tile.polygon.length) {
      const zStart = Math.max(0, settings.trayBaseMm - 0.05);
      const zTop = settings.trayBaseMm + settings.trayPocketDepthMm;
      const outer = tile.polygon.map((p) => ({ x: p.x + ox, y: p.y + oy }));
      const inner = pocket.map((p) => ({ x: p.x + ox, y: p.y + oy }));
      addMortarRim(tris, outer, inner, zStart, zTop);
    }

    // Matching loose test tile placed above the mini tray
    const looseY = trayH + gap - bounds.minY;
    const looseX = cursorX + pad - bounds.minX;
    const tileTris = buildTileSolid(tile, settings, looseX, looseY, 0);
    for (const t of tileTris) tris.push(t);

    cursorX += trayW + gap;
  }

  return tris;
}

/**
 * Estimate PLA print statistics (volume in cm³, weight in grams, print time in minutes).
 */
export function estimatePrintStats(
  mosaic: MosaicGeometry,
  settings: PrintSettings
): {
  tileCount: number;
  tilesWeightGrams: number;
  trayWeightGrams: number;
  totalWeightGrams: number;
  estimatedMinutes: number;
  fitsStandardBed: boolean;
} {
  let tilesAreaMm2 = 0;
  let validTiles = 0;
  for (const tile of mosaic.tiles) {
    const p = getTilePrintPolygon(tile, settings);
    if (p) {
      tilesAreaMm2 += polygonArea(p);
      validTiles++;
    }
  }

  // PLA density = 1.24 g/cm³, effective fill factor ~0.55 for 15% infill + 3 walls + top/bottom
  const effectiveDensity = 1.24 * 0.58;
  const tilesVolCm3 = (tilesAreaMm2 * settings.tileHeightMm) / 1000;
  const trayAreaMm2 = mosaic.outerWidthMm * mosaic.outerHeightMm;
  const ribAreaMm2 = Math.max(0, trayAreaMm2 - tilesAreaMm2);
  const trayVolCm3 =
    (trayAreaMm2 * settings.trayBaseMm + ribAreaMm2 * settings.trayPocketDepthMm) / 1000;

  const tilesWeightGrams = Math.round(tilesVolCm3 * effectiveDensity * 10) / 10;
  const trayWeightGrams = Math.round(trayVolCm3 * effectiveDensity * 10) / 10;
  const totalWeightGrams = Math.round((tilesWeightGrams + trayWeightGrams) * 10) / 10;
  // Rough 0.4mm nozzle volumetric rate ~ 11 g/hr -> ~5.5 min/g
  const estimatedMinutes = Math.max(15, Math.round(totalWeightGrams * 4.8));
  // Bambu Lab P1S build plate is 256 x 256 mm (250 mm safe printable area)
  const fitsStandardBed = mosaic.outerWidthMm <= 250 && mosaic.outerHeightMm <= 250;

  return {
    tileCount: validTiles,
    tilesWeightGrams,
    trayWeightGrams,
    totalWeightGrams,
    estimatedMinutes,
    fitsStandardBed,
  };
}

/**
 * Encode a list of 3D triangles into a valid IEEE-754 Binary STL ArrayBuffer.
 */
export function encodeBinarySTL(triangles: Triangle[], headerText = 'Zellije Lab PLA Export'): ArrayBuffer {
  const triCount = triangles.length;
  const byteLength = 84 + triCount * 50;
  const buffer = new ArrayBuffer(byteLength);
  const view = new DataView(buffer);

  // 80-byte ASCII header
  for (let i = 0; i < 80; i++) {
    view.setUint8(i, i < headerText.length ? headerText.charCodeAt(i) : 32);
  }
  view.setUint32(80, triCount, true);

  let offset = 84;
  for (let i = 0; i < triCount; i++) {
    const { a, b, c } = triangles[i];
    // Outward normal = normalize((b - a) x (c - a))
    const ux = b.x - a.x;
    const uy = b.y - a.y;
    const uz = b.z - a.z;
    const vx = c.x - a.x;
    const vy = c.y - a.y;
    const vz = c.z - a.z;
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz);
    if (len > 1e-9) {
      nx /= len;
      ny /= len;
      nz /= len;
    } else {
      nx = 0;
      ny = 0;
      nz = 1;
    }

    view.setFloat32(offset, nx, true);
    view.setFloat32(offset + 4, ny, true);
    view.setFloat32(offset + 8, nz, true);

    view.setFloat32(offset + 12, a.x, true);
    view.setFloat32(offset + 16, a.y, true);
    view.setFloat32(offset + 20, a.z, true);

    view.setFloat32(offset + 24, b.x, true);
    view.setFloat32(offset + 28, b.y, true);
    view.setFloat32(offset + 32, b.z, true);

    view.setFloat32(offset + 36, c.x, true);
    view.setFloat32(offset + 40, c.y, true);
    view.setFloat32(offset + 44, c.z, true);

    view.setUint16(offset + 48, 0, true);
    offset += 50;
  }

  return buffer;
}

export function triggerBinaryDownload(buffer: ArrayBuffer, filename: string): void {
  const blob = new Blob([buffer], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
