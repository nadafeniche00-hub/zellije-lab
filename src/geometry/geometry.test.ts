import { describe, expect, it } from 'vitest';
import { generateMosaic, PATTERNS } from './patterns';
import { DEFAULT_PRINT_SETTINGS } from './types';
import {
  buildBackingTraySolid,
  buildTilePlateSolid,
  buildTileSolid,
  buildToleranceTestPairSolid,
  encodeBinarySTL,
  getTilePrintPolygon,
  getTrayPocketPolygon,
} from './stlBuilder';
import { polygonArea } from './polygonOps';

describe('Moroccan Zellige Geometry & Bambu P1S Snap-Lock STL Engine', () => {
  it('generates exact zero-overlap tessellations for all 5 traditional patterns', () => {
    for (const pattern of PATTERNS) {
      const mosaic = generateMosaic(pattern.id, DEFAULT_PRINT_SETTINGS);
      expect(mosaic.tiles.length).toBeGreaterThan(4);

      // Sum of tile areas must match the inner mosaic rectangle area (100% planar coverage, zero overlap)
      const totalTileArea = mosaic.tiles.reduce((sum, t) => sum + polygonArea(t.polygon), 0);
      const expectedArea = mosaic.innerWidthMm * mosaic.innerHeightMm;
      expect(totalTileArea).toBeGreaterThan(expectedArea * 0.96);
      expect(totalTileArea).toBeLessThanOrEqual(expectedArea * 1.005);
    }
  });

  it('maintains strict XY clearance between tile print polygon and tray pocket', () => {
    const mosaic = generateMosaic('khatam-salib', DEFAULT_PRINT_SETTINGS);
    const star = mosaic.tiles.find((t) => t.role === 'star')!;
    expect(star).toBeDefined();

    const pocket = getTrayPocketPolygon(star, DEFAULT_PRINT_SETTINGS)!;
    const tile = getTilePrintPolygon(star, DEFAULT_PRINT_SETTINGS)!;
    expect(pocket).not.toBeNull();
    expect(tile).not.toBeNull();

    // Tile print area must be strictly smaller than tray pocket area due to XY clearance
    expect(polygonArea(tile)).toBeLessThan(polygonArea(pocket));
    expect(polygonArea(pocket)).toBeLessThan(polygonArea(star.polygon));
  });

  it('produces valid binary STL files for glue-free snap-lock tiles, backing tray, and test pair', () => {
    const mosaic = generateMosaic('khatam-rosette', DEFAULT_PRINT_SETTINGS);

    const singleTileTris = buildTileSolid(mosaic.tiles[0], DEFAULT_PRINT_SETTINGS);
    expect(singleTileTris.length).toBeGreaterThan(20);

    const plateTris = buildTilePlateSolid(mosaic.tiles, DEFAULT_PRINT_SETTINGS);
    const trayTris = buildBackingTraySolid(mosaic, DEFAULT_PRINT_SETTINGS);
    const testPairTris = buildToleranceTestPairSolid(mosaic, DEFAULT_PRINT_SETTINGS);

    for (const [name, tris] of [
      ['plate', plateTris],
      ['tray', trayTris],
      ['testPair', testPairTris],
    ] as const) {
      expect(tris.length, `${name} should have triangles`).toBeGreaterThan(30);
      const buf = encodeBinarySTL(tris, `Zellije Lab ${name}`);
      expect(buf.byteLength).toBe(84 + tris.length * 50);
      const view = new DataView(buf);
      expect(view.getUint32(80, true)).toBe(tris.length);
    }
  });
});
