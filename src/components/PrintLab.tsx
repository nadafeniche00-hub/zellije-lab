import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Download,
  Layers,
  Wrench,
  Sparkles,
} from 'lucide-react';
import {
  MOROCCAN_GLAZES,
  MoroccanGlaze,
  MosaicGeometry,
  PLA_PRESETS,
  PrintSettings,
} from '../geometry/types';
import {
  buildBackingTraySolid,
  buildTilePlateSolid,
  buildToleranceTestPairSolid,
  encodeBinarySTL,
  estimatePrintStats,
  triggerBinaryDownload,
} from '../geometry/stlBuilder';
import { AttractorConfig, evaluateTileAttractor } from '../geometry/attractor';

interface PrintLabProps {
  mosaic: MosaicGeometry;
  settings: PrintSettings;
  tileColors: Record<string, string>;
  onSettingsChange: (patch: Partial<PrintSettings>) => void;
  allGlazes?: MoroccanGlaze[];
  onExportBonus?: () => void;
  attractor?: AttractorConfig;
}

export const PrintLab: React.FC<PrintLabProps> = ({
  mosaic,
  settings,
  tileColors,
  onSettingsChange,
  allGlazes = MOROCCAN_GLAZES,
  onExportBonus,
  attractor,
}) => {
  const glazeMap = useMemo(() => new Map(allGlazes.map((g) => [g.id, g])), [allGlazes]);
  const [activePresetId, setActivePresetId] = useState<string>('bambu-p1s-snap');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const extraHeights = useMemo(() => {
    const map: Record<string, number> = {};
    if (!attractor?.enabled) return map;
    for (const tile of mosaic.tiles) {
      map[tile.id] = evaluateTileAttractor(
        tile,
        mosaic.innerWidthMm,
        mosaic.innerHeightMm,
        attractor
      ).extraHeightMm;
    }
    return map;
  }, [mosaic, attractor]);

  const stats = useMemo(() => estimatePrintStats(mosaic, settings), [mosaic, settings]);

  const colorGroups = useMemo(() => {
    const groups = new Map<string, typeof mosaic.tiles>();
    for (const tile of mosaic.tiles) {
      const glazeId = tileColors[tile.id] ?? tile.defaultGlazeId;
      const arr = groups.get(glazeId) ?? [];
      arr.push(tile);
      groups.set(glazeId, arr);
    }
    return Array.from(groups.entries()).map(([glazeId, tiles]) => ({
      glaze: glazeMap.get(glazeId) ?? MOROCCAN_GLAZES[0],
      tiles,
    }));
  }, [mosaic, tileColors]);

  const flashNotice = (msg: string) => {
    setExportNotice(msg);
    onExportBonus?.();
    setTimeout(() => setExportNotice(null), 3200);
  };

  const handleExportTray = () => {
    const tris = buildBackingTraySolid(mosaic, settings);
    const buf = encodeBinarySTL(tris, `Zellije Lab Tray ${mosaic.patternId} P1S`);
    triggerBinaryDownload(
      buf,
      `zellije-${mosaic.patternId}-backing-tray-p1s.stl`
    );
    flashNotice(`Exported Backing Tray (${tris.length.toLocaleString()} tris)`);
  };

  const handleExportAllTiles = () => {
    const tris = buildTilePlateSolid(mosaic.tiles, settings, extraHeights);
    const buf = encodeBinarySTL(tris, `Zellije Lab All Tiles ${mosaic.patternId} P1S`);
    triggerBinaryDownload(
      buf,
      `zellije-${mosaic.patternId}-all-tiles-snaplock.stl`
    );
    flashNotice(`Exported Full Tile Plate (${mosaic.tiles.length} tiles)`);
  };

  const handleExportColorPlate = (glazeId: string, tiles: typeof mosaic.tiles) => {
    const tris = buildTilePlateSolid(tiles, settings, extraHeights);
    const buf = encodeBinarySTL(tris, `Zellije Lab ${glazeId} Plate`);
    triggerBinaryDownload(
      buf,
      `zellije-${mosaic.patternId}-tiles-${glazeId}.stl`
    );
    flashNotice(`Exported ${tiles.length} ${glazeId} tiles (.stl)`);
  };

  const handleExportTestPair = () => {
    const tris = buildToleranceTestPairSolid(mosaic, settings);
    const buf = encodeBinarySTL(tris, `Zellije Lab P1S Snap-Fit Test Pair`);
    triggerBinaryDownload(
      buf,
      `zellije-${mosaic.patternId}-p1s-snapfit-test-pair.stl`
    );
    flashNotice('Exported 10-min Bambu P1S Snap-Fit Test Pair!');
  };

  // Visual exaggeration for the live cross-section diagram
  const gapPx = Math.max(4, Math.min(20, settings.clearanceMm * 48));
  const ridgePx = Math.max(0, Math.min(9, settings.snapRidgeMm * 52));
  const bevelPx = Math.max(2, Math.min(14, settings.topBevelMm * 18));

  return (
    <div className="panel-card right-panel">
      <h2 className="panel-section-title">
        <span>PLA Print Lab · Bambu P1S</span>
        <span className="arabic-hint">مختبر الطباعة</span>
      </h2>

      {/* Bambu P1S Build Plate Status */}
      <div className={`bed-badge ${stats.fitsStandardBed ? 'ok' : 'warn'}`}>
        {stats.fitsStandardBed ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
        <span>
          {stats.fitsStandardBed
            ? `Fits Bambu P1S (256×256 mm) · ${mosaic.outerWidthMm.toFixed(0)} × ${mosaic.outerHeightMm.toFixed(0)} mm`
            : `Exceeds P1S 250 mm safe zone (${mosaic.outerWidthMm.toFixed(0)} × ${mosaic.outerHeightMm.toFixed(0)} mm)`}
        </span>
      </div>

      {/* Presets */}
      <div>
        <div className="control-header" style={{ marginBottom: 6 }}>
          <span className="control-label">Glue-Free Fit Presets</span>
          <span style={{ fontSize: '0.7rem', color: 'var(--emerald)', fontWeight: 700 }}>
            Zero Glue · Support-Free
          </span>
        </div>
        <div className="preset-grid">
          {PLA_PRESETS.map((p) => (
            <button
              key={p.id}
              className={`preset-card ${activePresetId === p.id ? 'active' : ''}`}
              onClick={() => {
                setActivePresetId(p.id);
                onSettingsChange({
                  clearanceMm: p.clearanceMm,
                  snapRidgeMm: p.snapRidgeMm,
                  elephantFootMm: p.elephantFootMm,
                  mortarRibWidthMm: p.mortarRibWidthMm,
                });
              }}
            >
              <span className="preset-title">{p.label}</span>
              <span className="preset-sub">
                {p.nozzle} · {p.clearanceMm} mm gap · +{p.snapRidgeMm} mm lock
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Live Engineering Cross-Section Diagram */}
      <div className="diagram-box">
        <div
          style={{
            fontSize: '0.7rem',
            fontWeight: 700,
            color: 'var(--indigo)',
            marginBottom: 4,
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>CROSS-SECTION · GLUE-FREE SNAP-LOCK</span>
          <span style={{ color: 'var(--emerald)' }}>No Supports</span>
        </div>
        <svg viewBox="0 0 280 112" width="100%" height="106">
          {/* Tray solid base */}
          <rect x="8" y="84" width="264" height="20" fill="#d9cbb3" stroke="#7d6442" strokeWidth="1" />
          {/* Left mortar rib */}
          <rect x="8" y="42" width="38" height="42" fill="#d9cbb3" stroke="#7d6442" strokeWidth="1" />
          {/* Right mortar rib */}
          <rect x="234" y="42" width="38" height="42" fill="#d9cbb3" stroke="#7d6442" strokeWidth="1" />

          {/* Furmah Tile cross-section with bottom elephant-foot chamfer, snap-lock bead, and top bevel */}
          <polygon
            points={`
              ${46 + gapPx + 6},83
              ${234 - gapPx - 6},83
              ${234 - gapPx},75
              ${234 - gapPx},66
              ${234 - gapPx + ridgePx},58
              ${234 - gapPx},50
              ${234 - gapPx},30
              ${234 - gapPx - bevelPx},20
              ${46 + gapPx + bevelPx},20
              ${46 + gapPx},30
              ${46 + gapPx},50
              ${46 + gapPx - ridgePx},58
              ${46 + gapPx},66
              ${46 + gapPx},75
            `}
            fill="#1B4D7E"
            fillOpacity="0.88"
            stroke="#13293d"
            strokeWidth="1.2"
          />

          {/* Annotations */}
          <text x="140" y="54" textAnchor="middle" fill="#fbf7ef" fontSize="9.5" fontWeight="700">
            Furmah Tile ({settings.tileHeightMm.toFixed(1)} mm)
          </text>
          <text x="140" y="97" textAnchor="middle" fill="#4f3e27" fontSize="8.5" fontWeight="700">
            Mortar Backing Tray Base ({settings.trayBaseMm.toFixed(1)} mm)
          </text>
          <text x="27" y="36" textAnchor="middle" fill="#6a5d4f" fontSize="7.5" fontWeight="700">
            Rib {settings.mortarRibWidthMm.toFixed(1)}mm
          </text>
          <text x="253" y="36" textAnchor="middle" fill="#1c6b53" fontSize="7.5" fontWeight="700">
            Lock +{settings.snapRidgeMm.toFixed(2)}
          </text>
          <text x="140" y="13" textAnchor="middle" fill="#b84a2e" fontSize="8" fontWeight="700">
            XY Gap: {settings.clearanceMm.toFixed(2)} mm · Top Bevel: {settings.topBevelMm.toFixed(2)} mm
          </text>
        </svg>
      </div>

      {/* Precision Sliders */}
      <div className="control-row">
        <div className="control-header">
          <span className="control-label">XY Clearance (per edge)</span>
          <span className="control-value">{settings.clearanceMm.toFixed(2)} mm</span>
        </div>
        <input
          type="range"
          min={0.1}
          max={0.35}
          step={0.01}
          value={settings.clearanceMm}
          onChange={(e) => {
            setActivePresetId('custom');
            onSettingsChange({ clearanceMm: parseFloat(e.target.value) });
          }}
        />
      </div>

      <div className="control-row">
        <div className="control-header">
          <span className="control-label">Glue-Free Snap-Lock Ridge</span>
          <span className="control-value">+{settings.snapRidgeMm.toFixed(2)} mm</span>
        </div>
        <input
          type="range"
          min={0}
          max={0.14}
          step={0.01}
          value={settings.snapRidgeMm}
          onChange={(e) => {
            setActivePresetId('custom');
            onSettingsChange({ snapRidgeMm: parseFloat(e.target.value) });
          }}
        />
      </div>

      <div className="control-row">
        <div className="control-header">
          <span className="control-label">Cell Size / Scale</span>
          <span className="control-value">{settings.cellSizeMm} mm</span>
        </div>
        <input
          type="range"
          min={30}
          max={68}
          step={2}
          value={settings.cellSizeMm}
          onChange={(e) => onSettingsChange({ cellSizeMm: parseInt(e.target.value, 10) })}
        />
      </div>

      <div className="control-row">
        <div className="control-header">
          <span className="control-label">Grid Size (Cols × Rows)</span>
          <span className="control-value">
            {settings.cols} × {settings.rows}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="range"
            min={2}
            max={5}
            step={1}
            value={settings.cols}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10);
              onSettingsChange({ cols: v, rows: v });
            }}
          />
        </div>
      </div>

      <div className="control-row">
        <div className="control-header">
          <span className="control-label">Tile Height & Maâlem Top Bevel</span>
          <span className="control-value">
            {settings.tileHeightMm.toFixed(1)} mm / {settings.topBevelMm.toFixed(2)} mm
          </span>
        </div>
        <input
          type="range"
          min={3.0}
          max={7.0}
          step={0.2}
          value={settings.tileHeightMm}
          onChange={(e) => onSettingsChange({ tileHeightMm: parseFloat(e.target.value) })}
        />
      </div>

      {/* Print Estimates */}
      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-box-label">Furmah Tiles</div>
          <div className="stat-box-val">{stats.tileCount} pcs</div>
        </div>
        <div className="stat-box">
          <div className="stat-box-label">Est. PLA Weight</div>
          <div className="stat-box-val">{stats.totalWeightGrams} g</div>
        </div>
        <div className="stat-box">
          <div className="stat-box-label">Tray + Tiles</div>
          <div className="stat-box-val">
            {stats.trayWeightGrams}g / {stats.tilesWeightGrams}g
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-box-label">Est. P1S Time</div>
          <div className="stat-box-val">
            {Math.floor(stats.estimatedMinutes / 60)}h {stats.estimatedMinutes % 60}m
          </div>
        </div>
      </div>

      {/* Primary STL Exports */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button className="btn-emerald" onClick={handleExportTray}>
          <Layers size={16} />
          Export Backing Tray / Mortar Frame (.stl)
        </button>

        <button className="btn-primary" onClick={handleExportAllTiles}>
          <Download size={16} />
          Export All Snap-Lock Tiles Plate (.stl)
        </button>

        <button className="btn-terracotta" onClick={handleExportTestPair}>
          <Wrench size={15} />
          Export 10-Min P1S Snap-Fit Test Pair (.stl)
        </button>
      </div>

      {/* Per-Color Plates (Zero AMS Purge Waste!) */}
      <div>
        <div className="control-header" style={{ marginBottom: 6 }}>
          <span className="control-label">Export Tiles by Glaze Color</span>
          <span style={{ fontSize: '0.68rem', color: 'var(--ink-muted)' }}>
            0 purge waste on P1S
          </span>
        </div>
        <div className="color-export-list">
          {colorGroups.map(({ glaze, tiles }) => (
            <div key={glaze.id} className="color-export-row">
              <div className="color-export-left">
                <span
                  className="glaze-chip"
                  style={{ backgroundColor: glaze.hex, width: 16, height: 16, borderRadius: 4 }}
                />
                <span>{glaze.name}</span>
                <span style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>({tiles.length})</span>
              </div>
              <button
                className="mini-dl-btn"
                onClick={() => handleExportColorPlate(glaze.id, tiles)}
              >
                <Download size={12} />
                .STL
              </button>
            </div>
          ))}
        </div>
      </div>

      {exportNotice && (
        <div
          style={{
            background: 'rgba(28, 107, 83, 0.14)',
            border: '1px solid var(--emerald)',
            color: 'var(--emerald)',
            borderRadius: 9,
            padding: '8px 10px',
            fontSize: '0.76rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 7,
          }}
        >
          <Sparkles size={14} />
          <span>{exportNotice}</span>
        </div>
      )}
    </div>
  );
};
