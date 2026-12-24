import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Box,
  Compass,
  Eye,
  Grid,
  Palette,
  RotateCcw,
  Sparkles,
  Trophy,
  Wand2,
} from 'lucide-react';
import {
  DEFAULT_PRINT_SETTINGS,
  FurmahTile,
  MOROCCAN_GLAZES,
  PatternId,
  PrintSettings,
} from './geometry/types';
import { generateMosaic, PATTERNS } from './geometry/patterns';
import { Canvas2D } from './components/Canvas2D';
import { Preview3D } from './components/Preview3D';
import { PrintLab } from './components/PrintLab';
import { CodexModal } from './components/CodexModal';

type AppMode = 'atelier' | 'challenge';
type ViewMode = '2d' | '3d';
type BrushMode = 'single' | 'mirror4' | 'radial' | 'family';

function getMaalemRank(score: number): { title: string; arabic: string } {
  if (score >= 1600) return { title: 'Royal Master', arabic: 'المعلم السلطاني' };
  if (score >= 900) return { title: 'Maâlem', arabic: 'معلم' };
  if (score >= 400) return { title: 'Journeyman', arabic: 'صانع' };
  return { title: 'Apprentice', arabic: 'متعلم' };
}

export const App: React.FC = () => {
  const [patternId, setPatternId] = useState<PatternId>('khatam-salib');
  const [settings, setSettings] = useState<PrintSettings>(DEFAULT_PRINT_SETTINGS);
  const [mode, setMode] = useState<AppMode>('atelier');
  const [viewMode, setViewMode] = useState<ViewMode>('2d');
  const [selectedGlazeId, setSelectedGlazeId] = useState<string>('fez-cobalt');
  const [brushMode, setBrushMode] = useState<BrushMode>('mirror4');
  const [showToleranceOverlay, setShowToleranceOverlay] = useState<boolean>(true);
  const [trayColorHex, setTrayColorHex] = useState<string>('#EDE4D3');
  const [codexOpen, setCodexOpen] = useState<boolean>(false);

  // Tile colors map (tile.id -> glazeId)
  const [tileColors, setTileColors] = useState<Record<string, string>>({});

  // Maâlem Challenge game state
  const [placedTileIds, setPlacedTileIds] = useState<Set<string>>(new Set());
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [showChallengeHints, setShowChallengeHints] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'neutral' | 'good' | 'miss' }>({
    text: 'Select a mineral glaze and snap matching furmah tiles into the mortar bed!',
    tone: 'neutral',
  });

  const mosaic = useMemo(() => generateMosaic(patternId, settings), [patternId, settings]);

  // Reset default glazes whenever pattern or grid dimensions change
  useEffect(() => {
    const defaults: Record<string, string> = {};
    for (const t of mosaic.tiles) {
      defaults[t.id] = t.defaultGlazeId;
    }
    setTileColors(defaults);
    setPlacedTileIds(new Set());
    setStreak(0);
    setElapsedSec(0);
  }, [mosaic]);

  // Challenge timer
  const challengeComplete =
    mode === 'challenge' &&
    mosaic.tiles.length > 0 &&
    placedTileIds.size >= mosaic.tiles.length;

  useEffect(() => {
    if (mode !== 'challenge' || challengeComplete) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [mode, challengeComplete]);

  const handleSettingsChange = (patch: Partial<PrintSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handlePatternSelect = (id: PatternId) => {
    const def = PATTERNS.find((p) => p.id === id);
    setPatternId(id);
    if (def) {
      setSettings((prev) => ({
        ...prev,
        cellSizeMm: def.defaultCellSizeMm,
      }));
    }
  };

  const handleResetTraditional = () => {
    const defaults: Record<string, string> = {};
    for (const t of mosaic.tiles) {
      defaults[t.id] = t.defaultGlazeId;
    }
    setTileColors(defaults);
  };

  const handleRandomHarmonicPalette = () => {
    const palettes = [
      ['fez-cobalt', 'tadelakt-ivory', 'saffron-ochre', 'meknes-emerald'],
      ['marrakesh-terracotta', 'tadelakt-ivory', 'saffron-ochre', 'atlas-onyx'],
      ['chefchaouen-teal', 'fez-cobalt', 'tadelakt-ivory', 'saffron-ochre'],
      ['cedar-plum', 'saffron-ochre', 'tadelakt-ivory', 'meknes-emerald'],
    ];
    const pick = palettes[Math.floor(Math.random() * palettes.length)];
    const roles = Array.from(new Set(mosaic.tiles.map((t) => t.role)));
    const next: Record<string, string> = {};
    for (const t of mosaic.tiles) {
      const rIdx = roles.indexOf(t.role);
      const checker = (Math.abs(t.gridX + t.gridY) % 2) === 0 ? 0 : 1;
      const glaze = pick[(rIdx + (rIdx === 0 ? checker : 0)) % pick.length];
      next[t.id] = glaze;
    }
    setTileColors(next);
  };

  const handleStartChallenge = () => {
    setMode('challenge');
    setViewMode('2d');
    setPlacedTileIds(new Set());
    setStreak(0);
    setElapsedSec(0);
    setFeedback({
      text: 'Match the traditional blueprint glazes to snap every furmah tile into place!',
      tone: 'neutral',
    });
  };

  const handleTileClick = (clicked: FurmahTile) => {
    if (mode === 'challenge') {
      if (placedTileIds.has(clicked.id)) return;
      const targetGlaze = tileColors[clicked.id] ?? clicked.defaultGlazeId;
      if (selectedGlazeId === targetGlaze) {
        const nextPlaced = new Set(placedTileIds);
        nextPlaced.add(clicked.id);
        const nextStreak = streak + 1;
        const mult = Math.min(5, 1 + Math.floor(nextStreak / 3));
        const pts = 50 * mult;
        setPlacedTileIds(nextPlaced);
        setStreak(nextStreak);
        setScore((s) => s + pts);
        setFeedback({
          text: `Snap! ${clicked.roleLabel} glazed (+${pts} pts · ×${mult} streak)`,
          tone: 'good',
        });
      } else {
        const expected = MOROCCAN_GLAZES.find((g) => g.id === targetGlaze);
        setStreak(0);
        setFeedback({
          text: `Wrong glaze for ${clicked.roleLabel} — try ${expected?.name ?? 'another mineral glaze'}!`,
          tone: 'miss',
        });
      }
      return;
    }

    // Atelier Painting Mode with Symmetry Brushes
    const cx = mosaic.innerWidthMm * 0.5;
    const cy = mosaic.innerHeightMm * 0.5;
    const targets: FurmahTile[] = [clicked];

    if (brushMode === 'family') {
      for (const t of mosaic.tiles) {
        if (t.role === clicked.role) targets.push(t);
      }
    } else if (brushMode === 'mirror4' || brushMode === 'radial') {
      const dx = clicked.centroid.x - cx;
      const dy = clicked.centroid.y - cy;
      const symPoints =
        brushMode === 'mirror4'
          ? [
              { x: cx + dx, y: cy + dy },
              { x: cx - dx, y: cy + dy },
              { x: cx + dx, y: cy - dy },
              { x: cx - dx, y: cy - dy },
            ]
          : [
              { x: cx + dx, y: cy + dy },
              { x: cx - dx, y: cy + dy },
              { x: cx + dx, y: cy - dy },
              { x: cx - dx, y: cy - dy },
              { x: cx + dy, y: cy + dx },
              { x: cx - dy, y: cy + dx },
              { x: cx + dy, y: cy - dx },
              { x: cx - dy, y: cy - dx },
            ];

      const tol = settings.cellSizeMm * 0.22;
      for (const t of mosaic.tiles) {
        if (t.role !== clicked.role) continue;
        for (const sp of symPoints) {
          if (Math.hypot(t.centroid.x - sp.x, t.centroid.y - sp.y) < tol) {
            targets.push(t);
            break;
          }
        }
      }
    }

    setTileColors((prev) => {
      const next = { ...prev };
      for (const t of targets) {
        next[t.id] = selectedGlazeId;
      }
      return next;
    });
  };

  const activePattern = PATTERNS.find((p) => p.id === patternId) ?? PATTERNS[0];
  const rank = getMaalemRank(score);
  const formatTime = (sec: number) =>
    `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className="app-shell">
      <div className="sebka-strip" />

      <header className="app-header">
        <div className="brand-lockup">
          <div className="brand-emblem" aria-hidden="true">
            <svg viewBox="0 0 36 36" width="28" height="28">
              <rect
                x="7"
                y="7"
                width="22"
                height="22"
                fill="none"
                stroke="#e5c687"
                strokeWidth="2.2"
              />
              <rect
                x="7"
                y="7"
                width="22"
                height="22"
                fill="none"
                stroke="#e5c687"
                strokeWidth="2.2"
                transform="rotate(45 18 18)"
              />
              <circle cx="18" cy="18" r="3.4" fill="#c5933a" />
            </svg>
          </div>
          <div>
            <h1 className="brand-title">
              <span>Zellije Lab</span>
              <span className="brand-arabic font-arabic">دار الزليج</span>
            </h1>
            <p className="brand-subtitle">
              Moroccan Geometric Craft Game &amp; Glue-Free Bambu P1S PLA Mosaic Studio
            </p>
          </div>
        </div>

        <nav className="mode-tabs" aria-label="Workspace mode">
          <button
            className={`mode-tab ${mode === 'atelier' ? 'active' : ''}`}
            onClick={() => setMode('atelier')}
          >
            <Palette size={15} />
            Atelier Studio
          </button>
          <button
            className={`mode-tab ${mode === 'challenge' ? 'active' : ''}`}
            onClick={handleStartChallenge}
          >
            <Trophy size={15} />
            Maâlem Challenge
          </button>
        </nav>

        <div className="header-actions">
          <button className="btn-outline-gold" onClick={() => setCodexOpen(true)}>
            <BookOpen size={15} />
            Artisan Codex &amp; P1S Guide
          </button>
        </div>
      </header>

      <main className="workspace-grid">
        {/* LEFT PANEL: Moroccan Patterns & Mineral Glazes */}
        <aside className="panel-card">
          <h2 className="panel-section-title">
            <span>Traditional Patterns</span>
            <span className="arabic-hint">الأشكال الهندسية</span>
          </h2>

          <div className="pattern-list">
            {PATTERNS.map((p) => (
              <button
                key={p.id}
                className={`pattern-btn ${patternId === p.id ? 'active' : ''}`}
                onClick={() => handlePatternSelect(p.id)}
              >
                <div className="pattern-btn-top">
                  <span className="pattern-name">{p.name}</span>
                  <span className="pattern-city">{p.city}</span>
                </div>
                <div className="pattern-meta">
                  <span>{p.symmetry}</span>
                  <span className="font-arabic" style={{ color: 'var(--brass)', fontSize: '0.9rem' }}>
                    {p.arabicName}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <h2 className="panel-section-title" style={{ marginTop: 4 }}>
            <span>Mineral Glazes</span>
            <span className="arabic-hint">ألوان الزليج</span>
          </h2>

          <div className="glaze-grid">
            {MOROCCAN_GLAZES.map((g) => (
              <button
                key={g.id}
                className={`glaze-swatch ${selectedGlazeId === g.id ? 'active' : ''}`}
                onClick={() => setSelectedGlazeId(g.id)}
              >
                <span className="glaze-chip" style={{ backgroundColor: g.hex }} />
                <span className="glaze-label">
                  <span className="glaze-name">{g.name}</span>
                  <span className="glaze-arabic">{g.arabicName}</span>
                </span>
              </button>
            ))}
          </div>

          {mode === 'atelier' && (
            <>
              <h2 className="panel-section-title" style={{ marginTop: 4 }}>
                <span>Symmetry Brush</span>
                <span className="arabic-hint">التناظر</span>
              </h2>
              <div className="pill-group">
                <button
                  className={`pill-btn ${brushMode === 'single' ? 'active' : ''}`}
                  onClick={() => setBrushMode('single')}
                >
                  Single Tile
                </button>
                <button
                  className={`pill-btn ${brushMode === 'mirror4' ? 'active' : ''}`}
                  onClick={() => setBrushMode('mirror4')}
                >
                  4-Fold Mirror
                </button>
                <button
                  className={`pill-btn ${brushMode === 'radial' ? 'active' : ''}`}
                  onClick={() => setBrushMode('radial')}
                >
                  8-Fold Radial
                </button>
                <button
                  className={`pill-btn ${brushMode === 'family' ? 'active' : ''}`}
                  onClick={() => setBrushMode('family')}
                >
                  Tile Family
                </button>
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <button className="btn-secondary" style={{ flex: 1 }} onClick={handleRandomHarmonicPalette}>
                  <Wand2 size={14} />
                  Harmony
                </button>
                <button className="btn-secondary" style={{ flex: 1 }} onClick={handleResetTraditional}>
                  <RotateCcw size={14} />
                  Classic
                </button>
              </div>
            </>
          )}
        </aside>

        {/* CENTER STAGE: 2D Mosaic Game / 3D Snap-Fit Assembly */}
        <section className="stage-card">
          <div className="stage-toolbar">
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <h2 style={{ margin: 0, fontSize: '1.08rem', color: 'var(--indigo)' }}>
                  {activePattern.name}
                </h2>
                <span className="font-arabic" style={{ color: 'var(--brass)', fontSize: '1.1rem' }}>
                  {activePattern.arabicName}
                </span>
              </div>
              <div style={{ fontSize: '0.77rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                {activePattern.description}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {viewMode === '2d' && mode === 'atelier' && (
                <button
                  className={`btn-secondary ${showToleranceOverlay ? 'active' : ''}`}
                  onClick={() => setShowToleranceOverlay((v) => !v)}
                  style={
                    showToleranceOverlay
                      ? { borderColor: 'var(--emerald)', color: 'var(--emerald)', background: 'rgba(28,107,83,0.08)' }
                      : undefined
                  }
                >
                  <Compass size={14} />
                  {showToleranceOverlay ? 'Tolerance Lines On' : 'Tolerance Lines Off'}
                </button>
              )}

              {mode === 'challenge' && viewMode === '2d' && (
                <button
                  className="btn-secondary"
                  onClick={() => setShowChallengeHints((v) => !v)}
                >
                  <Eye size={14} />
                  {showChallengeHints ? 'Blueprint Hints On' : 'Master Blind Mode'}
                </button>
              )}

              <div className="view-toggle">
                <button
                  className={`view-btn ${viewMode === '2d' ? 'active' : ''}`}
                  onClick={() => setViewMode('2d')}
                >
                  <Grid size={14} />
                  2D Mosaic
                </button>
                <button
                  className={`view-btn ${viewMode === '3d' ? 'active' : ''}`}
                  onClick={() => setViewMode('3d')}
                >
                  <Box size={14} />
                  3D Snap-Fit
                </button>
              </div>
            </div>
          </div>

          {/* Maâlem Challenge HUD */}
          {mode === 'challenge' && (
            <div className="game-hud">
              <div className="hud-stats">
                <div className="hud-stat">
                  <span className="hud-stat-label">Rank</span>
                  <span className="hud-stat-val">
                    {rank.title}{' '}
                    <span className="font-arabic" style={{ color: 'var(--brass-light)', fontSize: '0.95rem' }}>
                      {rank.arabic}
                    </span>
                  </span>
                </div>
                <div className="hud-stat">
                  <span className="hud-stat-label">Score</span>
                  <span className="hud-stat-val">{score}</span>
                </div>
                <div className="hud-stat">
                  <span className="hud-stat-label">Placed</span>
                  <span className="hud-stat-val">
                    {placedTileIds.size} / {mosaic.tiles.length}
                  </span>
                </div>
                <div className="hud-stat">
                  <span className="hud-stat-label">Time</span>
                  <span className="hud-stat-val">{formatTime(elapsedSec)}</span>
                </div>
              </div>
              <div className={`hud-feedback ${feedback.tone}`}>{feedback.text}</div>
            </div>
          )}

          {challengeComplete && (
            <div className="victory-banner">
              <div>
                <strong style={{ color: 'var(--emerald)', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={16} />
                  Masterpiece Complete! Your {activePattern.name} is ready for Bambu P1S PLA printing.
                </strong>
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                  Inspect the glue-free snap-fit in 3D or export your STL plates in the Print Lab.
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-secondary" onClick={() => setViewMode('3d')}>
                  Inspect 3D Fit
                </button>
                <button
                  className="btn-primary"
                  style={{ width: 'auto' }}
                  onClick={() => {
                    const idx = PATTERNS.findIndex((p) => p.id === patternId);
                    const nextPattern = PATTERNS[(idx + 1) % PATTERNS.length];
                    handlePatternSelect(nextPattern.id);
                  }}
                >
                  Next Pattern →
                </button>
              </div>
            </div>
          )}

          {viewMode === '2d' ? (
            <Canvas2D
              mosaic={mosaic}
              settings={settings}
              tileColors={tileColors}
              mode={mode}
              placedTileIds={placedTileIds}
              showToleranceOverlay={showToleranceOverlay}
              showChallengeHints={showChallengeHints}
              onTileClick={handleTileClick}
              trayColorHex={trayColorHex}
            />
          ) : (
            <Preview3D
              mosaic={mosaic}
              settings={settings}
              tileColors={tileColors}
              trayColorHex={trayColorHex}
              onTrayColorChange={setTrayColorHex}
            />
          )}
        </section>

        {/* RIGHT PANEL: Bambu P1S Glue-Free PLA Print Lab */}
        <PrintLab
          mosaic={mosaic}
          settings={settings}
          tileColors={tileColors}
          onSettingsChange={handleSettingsChange}
        />
      </main>

      <CodexModal open={codexOpen} onClose={() => setCodexOpen(false)} />
    </div>
  );
};
