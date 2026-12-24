import { Vec2 } from './types';

const EPS = 1e-6;

export function signedArea(poly: Vec2[]): number {
  let area = 0;
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const p1 = poly[i];
    const p2 = poly[(i + 1) % n];
    area += p1.x * p2.y - p2.x * p1.y;
  }
  return area * 0.5;
}

export function polygonArea(poly: Vec2[]): number {
  return Math.abs(signedArea(poly));
}

export function ensureCCW(poly: Vec2[]): Vec2[] {
  const cleaned = removeDuplicateVertices(poly);
  if (cleaned.length < 3) return cleaned;
  return signedArea(cleaned) < 0 ? [...cleaned].reverse() : cleaned;
}

export function removeDuplicateVertices(poly: Vec2[], tol = 1e-4): Vec2[] {
  if (poly.length === 0) return [];
  const out: Vec2[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const prev = out[out.length - 1];
    if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > tol) {
      out.push(p);
    }
  }
  if (out.length > 1) {
    const first = out[0];
    const last = out[out.length - 1];
    if (Math.hypot(first.x - last.x, first.y - last.y) <= tol) {
      out.pop();
    }
  }
  // Remove collinear points
  const res: Vec2[] = [];
  const n = out.length;
  if (n < 3) return out;
  for (let i = 0; i < n; i++) {
    const prev = out[(i - 1 + n) % n];
    const curr = out[i];
    const next = out[(i + 1) % n];
    const ux = curr.x - prev.x;
    const uy = curr.y - prev.y;
    const vx = next.x - curr.x;
    const vy = next.y - curr.y;
    const cross = Math.abs(ux * vy - uy * vx);
    const lenProd = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    if (lenProd > EPS && cross / lenProd > 1e-4) {
      res.push(curr);
    }
  }
  return res.length >= 3 ? res : out;
}

export function polygonCentroid(poly: Vec2[]): Vec2 {
  const n = poly.length;
  if (n === 0) return { x: 0, y: 0 };
  let cx = 0;
  let cy = 0;
  let a = 0;
  for (let i = 0; i < n; i++) {
    const p0 = poly[i];
    const p1 = poly[(i + 1) % n];
    const f = p0.x * p1.y - p1.x * p0.y;
    a += f;
    cx += (p0.x + p1.x) * f;
    cy += (p0.y + p1.y) * f;
  }
  a *= 0.5;
  if (Math.abs(a) < EPS) {
    const sx = poly.reduce((s, p) => s + p.x, 0) / n;
    const sy = poly.reduce((s, p) => s + p.y, 0) / n;
    return { x: sx, y: sy };
  }
  return { x: cx / (6 * a), y: cy / (6 * a) };
}

export function polygonBounds(poly: Vec2[]): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
} {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of poly) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

/**
 * Exact perpendicular inward offset for a simple CCW polygon.
 * Uses miter intersection with safety clamping so acute star tips never invert or spike.
 * Returns null if the polygon collapses completely at the requested inset.
 */
export function insetPolygon(rawPoly: Vec2[], inset: number): Vec2[] | null {
  const poly = ensureCCW(rawPoly);
  const n = poly.length;
  if (n < 3) return null;
  if (inset <= 1e-6) return poly;

  // Check approximate inradius so tiny clipped slivers don't invert
  const area = polygonArea(poly);
  let perimeter = 0;
  for (let i = 0; i < n; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % n];
    perimeter += Math.hypot(b.x - a.x, b.y - a.y);
  }
  if (perimeter < EPS || area / perimeter < inset * 0.55) {
    return null;
  }

  const out: Vec2[] = [];
  const miterLimit = 3.2;

  for (let i = 0; i < n; i++) {
    const pPrev = poly[(i - 1 + n) % n];
    const pCurr = poly[i];
    const pNext = poly[(i + 1) % n];

    const e1x = pCurr.x - pPrev.x;
    const e1y = pCurr.y - pPrev.y;
    const l1 = Math.hypot(e1x, e1y);
    const e2x = pNext.x - pCurr.x;
    const e2y = pNext.y - pCurr.y;
    const l2 = Math.hypot(e2x, e2y);

    if (l1 < EPS || l2 < EPS) continue;

    // Inward unit normals for CCW polygon: (-dy, dx) / len
    const n1x = -e1y / l1;
    const n1y = e1x / l1;
    const n2x = -e2y / l2;
    const n2y = e2x / l2;

    // Intersect offset lines:
    // L1: (pCurr + inset * n1) + t * (e1/l1)
    // L2: (pCurr + inset * n2) + s * (e2/l2)
    const d1x = e1x / l1;
    const d1y = e1y / l1;
    const d2x = e2x / l2;
    const d2y = e2y / l2;

    const det = d1x * d2y - d1y * d2x;
    if (Math.abs(det) < 1e-5) {
      out.push({ x: pCurr.x + n1x * inset, y: pCurr.y + n1y * inset });
    } else {
      const rx = (n2x - n1x) * inset;
      const ry = (n2y - n1y) * inset;
      const t = (rx * d2y - ry * d2x) / det;
      let ix = pCurr.x + n1x * inset + d1x * t;
      let iy = pCurr.y + n1y * inset + d1y * t;

      // Clamp excessive miter length on sharp vertices
      const dist = Math.hypot(ix - pCurr.x, iy - pCurr.y);
      if (dist > inset * miterLimit) {
        const scale = (inset * miterLimit) / dist;
        ix = pCurr.x + (ix - pCurr.x) * scale;
        iy = pCurr.y + (iy - pCurr.y) * scale;
      }
      out.push({ x: ix, y: iy });
    }
  }

  const cleaned = removeDuplicateVertices(out, 1e-3);
  if (cleaned.length < 3) return null;

  const newSignedArea = signedArea(cleaned);
  if (newSignedArea <= 0.15) return null;

  // Verify no edge flipped direction relative to the original polygon
  if (cleaned.length === n) {
    let flippedCount = 0;
    for (let i = 0; i < n; i++) {
      const oa = poly[i];
      const ob = poly[(i + 1) % n];
      const na = cleaned[i];
      const nb = cleaned[(i + 1) % n];
      const dot = (ob.x - oa.x) * (nb.x - na.x) + (ob.y - oa.y) * (nb.y - na.y);
      if (dot < 0) flippedCount++;
    }
    if (flippedCount > 0) {
      // Fallback: centroid-preserving shrink toward safe inset
      const c = polygonCentroid(poly);
      const shrink = Math.max(0.2, 1 - (inset * perimeter) / (2 * area));
      const fallback = poly.map((p) => ({
        x: c.x + (p.x - c.x) * shrink,
        y: c.y + (p.y - c.y) * shrink,
      }));
      return signedArea(fallback) > 0.15 ? fallback : null;
    }
  }

  return cleaned;
}

/**
 * Sutherland-Hodgman polygon clipping against an axis-aligned rectangle.
 */
export function clipPolygonToRect(
  poly: Vec2[],
  minX: number,
  minY: number,
  maxX: number,
  maxY: number
): Vec2[] {
  let output = [...poly];

  const clipEdge = (
    input: Vec2[],
    isInside: (p: Vec2) => boolean,
    intersect: (a: Vec2, b: Vec2) => Vec2
  ): Vec2[] => {
    const res: Vec2[] = [];
    const n = input.length;
    if (n === 0) return res;
    for (let i = 0; i < n; i++) {
      const curr = input[i];
      const prev = input[(i - 1 + n) % n];
      const currIn = isInside(curr);
      const prevIn = isInside(prev);
      if (currIn) {
        if (!prevIn) res.push(intersect(prev, curr));
        res.push(curr);
      } else if (prevIn) {
        res.push(intersect(prev, curr));
      }
    }
    return res;
  };

  // Left: x >= minX
  output = clipEdge(
    output,
    (p) => p.x >= minX - EPS,
    (a, b) => {
      const t = (minX - a.x) / (b.x - a.x);
      return { x: minX, y: a.y + t * (b.y - a.y) };
    }
  );
  // Right: x <= maxX
  output = clipEdge(
    output,
    (p) => p.x <= maxX + EPS,
    (a, b) => {
      const t = (maxX - a.x) / (b.x - a.x);
      return { x: maxX, y: a.y + t * (b.y - a.y) };
    }
  );
  // Bottom: y >= minY
  output = clipEdge(
    output,
    (p) => p.y >= minY - EPS,
    (a, b) => {
      const t = (minY - a.y) / (b.y - a.y);
      return { x: a.x + t * (b.x - a.x), y: minY };
    }
  );
  // Top: y <= maxY
  output = clipEdge(
    output,
    (p) => p.y <= maxY + EPS,
    (a, b) => {
      const t = (maxY - a.y) / (b.y - a.y);
      return { x: a.x + t * (b.x - a.x), y: maxY };
    }
  );

  return ensureCCW(output);
}

function cross2D(a: Vec2, b: Vec2, c: Vec2): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function pointInTriangle(p: Vec2, a: Vec2, b: Vec2, c: Vec2): boolean {
  const c1 = cross2D(a, b, p);
  const c2 = cross2D(b, c, p);
  const c3 = cross2D(c, a, p);
  return c1 >= -EPS && c2 >= -EPS && c3 >= -EPS;
}

/**
 * Ear-clipping triangulation for arbitrary simple CCW polygons (including concave stars/crosses).
 * Returns array of index triples [i0, i1, i2] referencing the input polygon.
 */
export function triangulatePolygon(rawPoly: Vec2[]): [number, number, number][] {
  const poly = rawPoly;
  const n = poly.length;
  if (n < 3) return [];
  if (n === 3) return [[0, 1, 2]];

  const indices: number[] = Array.from({ length: n }, (_, i) => i);
  const triangles: [number, number, number][] = [];

  let guard = n * n * 2;
  while (indices.length > 3 && guard-- > 0) {
    const m = indices.length;
    let earFound = false;

    for (let i = 0; i < m; i++) {
      const iPrev = indices[(i - 1 + m) % m];
      const iCurr = indices[i];
      const iNext = indices[(i + 1) % m];

      const a = poly[iPrev];
      const b = poly[iCurr];
      const c = poly[iNext];

      // Must be a convex vertex (CCW turn)
      if (cross2D(a, b, c) <= EPS) continue;

      // Ensure no other vertex lies inside triangle (a, b, c)
      let containsPoint = false;
      for (let j = 0; j < m; j++) {
        const idx = indices[j];
        if (idx === iPrev || idx === iCurr || idx === iNext) continue;
        if (pointInTriangle(poly[idx], a, b, c)) {
          containsPoint = true;
          break;
        }
      }

      if (!containsPoint) {
        triangles.push([iPrev, iCurr, iNext]);
        indices.splice(i, 1);
        earFound = true;
        break;
      }
    }

    if (!earFound) {
      // Relaxed fallback for nearly-collinear vertices
      const iPrev = indices[0];
      const iCurr = indices[1];
      const iNext = indices[2];
      triangles.push([iPrev, iCurr, iNext]);
      indices.splice(1, 1);
    }
  }

  if (indices.length === 3) {
    triangles.push([indices[0], indices[1], indices[2]]);
  }

  return triangles;
}

export function polygonToSvgPath(poly: Vec2[]): string {
  if (poly.length === 0) return '';
  return (
    poly
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(3)},${p.y.toFixed(3)}`)
      .join(' ') + ' Z'
  );
}
