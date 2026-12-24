import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  MOROCCAN_GLAZES,
  MoroccanGlaze,
  MosaicGeometry,
  PrintSettings,
  Triangle,
} from '../geometry/types';
import { buildBackingTraySolid, buildTileSolid } from '../geometry/stlBuilder';
import { AttractorConfig, evaluateTileAttractor } from '../geometry/attractor';

interface Preview3DProps {
  mosaic: MosaicGeometry;
  settings: PrintSettings;
  tileColors: Record<string, string>;
  trayColorHex: string;
  onTrayColorChange: (hex: string) => void;
  allGlazes?: MoroccanGlaze[];
  attractor?: AttractorConfig;
}

function trianglesToGeometry(tris: Triangle[]): THREE.BufferGeometry {
  const positions = new Float32Array(tris.length * 9);
  let idx = 0;
  for (const t of tris) {
    positions[idx++] = t.a.x;
    positions[idx++] = t.a.y;
    positions[idx++] = t.a.z;
    positions[idx++] = t.b.x;
    positions[idx++] = t.b.y;
    positions[idx++] = t.b.z;
    positions[idx++] = t.c.x;
    positions[idx++] = t.c.y;
    positions[idx++] = t.c.z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

const TRAY_FILAMENTS = [
  { name: 'Tadelakt Ivory PLA', hex: '#EDE4D3' },
  { name: 'Atlas Onyx PLA', hex: '#232A32' },
  { name: 'Terracotta Clay PLA', hex: '#9D4832' },
  { name: 'Saffron Brass PLA', hex: '#B98A3A' },
];

export const Preview3D: React.FC<Preview3DProps> = ({
  mosaic,
  settings,
  tileColors,
  trayColorHex,
  onTrayColorChange,
  allGlazes = MOROCCAN_GLAZES,
  attractor,
}) => {
  const glazeMap = new Map(allGlazes.map((g) => [g.id, g]));
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [explode, setExplode] = useState(0.18);
  const tilesGroupRef = useRef<THREE.Group | null>(null);
  const trayBaseRef = useRef<number>(settings.trayBaseMm);

  // Orbit state stored in refs for silky smooth dragging
  const orbitRef = useRef({
    theta: 0.65,
    phi: 0.85,
    radius: Math.max(mosaic.outerWidthMm, mosaic.outerHeightMm) * 1.45,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    trayBaseRef.current = settings.trayBaseMm;
    if (tilesGroupRef.current) {
      tilesGroupRef.current.position.y = settings.trayBaseMm + explode * 28;
    }
  }, [explode, settings.trayBaseMm]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#E8DCC8');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.5, 2000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Warm Moroccan courtyard lighting
    const hemi = new THREE.HemisphereLight('#fff8ec', '#8f795e', 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff4de', 1.35);
    keyLight.position.set(120, 190, 140);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#7db1df', 0.5);
    rimLight.position.set(-140, 90, -120);
    scene.add(rimLight);

    // Root assembly centered at origin (rotate Z-up STL space -> Y-up Three.js space)
    const root = new THREE.Group();
    root.rotation.x = -Math.PI / 2;
    const cx = mosaic.outerWidthMm * 0.5;
    const cy = mosaic.outerHeightMm * 0.5;
    root.position.set(-cx, 0, cy);
    scene.add(root);

    // 1. Backing tray mesh
    const trayTris = buildBackingTraySolid(mosaic, settings);
    const trayGeo = trianglesToGeometry(trayTris);
    const trayMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(trayColorHex),
      roughness: 0.58,
      metalness: 0.05,
    });
    const trayMesh = new THREE.Mesh(trayGeo, trayMat);
    trayMesh.receiveShadow = true;
    trayMesh.castShadow = true;
    root.add(trayMesh);

    // 2. Individual glazed Furmah tiles grouped by glaze for fast rendering
    const tilesGroup = new THREE.Group();
    tilesGroup.position.set(-cx, settings.trayBaseMm + explode * 28, cy);
    tilesGroup.rotation.x = -Math.PI / 2;
    scene.add(tilesGroup);
    tilesGroupRef.current = tilesGroup;

    const byGlaze = new Map<string, Triangle[]>();
    const b = settings.frameBorderMm;

    for (const tile of mosaic.tiles) {
      const att = attractor
        ? evaluateTileAttractor(tile, mosaic.innerWidthMm, mosaic.innerHeightMm, attractor)
        : null;
      const glazeId = att?.gradientGlazeId || tileColors[tile.id] || tile.defaultGlazeId;
      const extraH = att?.extraHeightMm ?? 0;
      const tris = buildTileSolid(tile, settings, b, b, 0, extraH);
      const list = byGlaze.get(glazeId) ?? [];
      for (const t of tris) list.push(t);
      byGlaze.set(glazeId, list);
    }

    const disposableGeos: THREE.BufferGeometry[] = [trayGeo];
    const disposableMats: THREE.Material[] = [trayMat];

    for (const [glazeId, tris] of byGlaze.entries()) {
      if (tris.length === 0) continue;
      const glaze = glazeMap.get(glazeId) ?? MOROCCAN_GLAZES[0];
      const geo = trianglesToGeometry(tris);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(glaze.hex),
        roughness: glaze.roughness,
        metalness: glaze.metalness,
      });
      disposableGeos.push(geo);
      disposableMats.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      tilesGroup.add(mesh);
    }

    // Subtle tabletop grid
    const gridHelper = new THREE.GridHelper(320, 16, '#c5933a', '#d3c4aa');
    gridHelper.position.y = -0.2;
    scene.add(gridHelper);

    const updateCamera = () => {
      const { theta, phi, radius } = orbitRef.current;
      camera.position.set(
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.cos(theta)
      );
      camera.lookAt(0, 6, 0);
    };
    updateCamera();

    let animId = 0;
    const renderLoop = () => {
      animId = requestAnimationFrame(renderLoop);
      renderer.render(scene, camera);
    };
    renderLoop();

    const onPointerDown = (e: PointerEvent) => {
      orbitRef.current.dragging = true;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!orbitRef.current.dragging) return;
      const dx = e.clientX - orbitRef.current.lastX;
      const dy = e.clientY - orbitRef.current.lastY;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      orbitRef.current.theta -= dx * 0.008;
      orbitRef.current.phi = Math.max(0.18, Math.min(Math.PI * 0.48, orbitRef.current.phi - dy * 0.008));
      updateCamera();
    };
    const onPointerUp = () => {
      orbitRef.current.dragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.radius = Math.max(
        70,
        Math.min(480, orbitRef.current.radius + e.deltaY * 0.18)
      );
      updateCamera();
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [mosaic, settings, tileColors, trayColorHex, attractor]);

  return (
    <div className="canvas-viewport">
      <div className="viewer-3d-wrap">
        <div ref={mountRef} style={{ width: '100%', height: '100%', minHeight: 480, cursor: 'grab' }} />
        <div className="viewer-3d-controls">
          <div className="viewer-3d-slider">
            <span>Exploded Snap-Fit</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={explode}
              onChange={(e) => setExplode(parseFloat(e.target.value))}
            />
            <span style={{ minWidth: 38, textAlign: 'right' }}>{Math.round(explode * 100)}%</span>
          </div>
          <div className="tray-color-pills">
            <span style={{ fontSize: '0.74rem', opacity: 0.85, marginRight: 4 }}>Tray PLA:</span>
            {TRAY_FILAMENTS.map((f) => (
              <button
                key={f.hex}
                title={f.name}
                className={`tray-dot ${trayColorHex === f.hex ? 'active' : ''}`}
                style={{ backgroundColor: f.hex }}
                onClick={() => onTrayColorChange(f.hex)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
