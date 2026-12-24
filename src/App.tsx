import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Box,
  Compass,
  Eye,
  Grid,
  Landmark,
  Palette,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import {
  DEFAULT_PRINT_SETTINGS,
  FurmahTile,
  MOROCCAN_GLAZES,
  MoroccanGlaze,
  PatternId,
  PrintSettings,
} from './geometry/types';
import { generateMosaic, PATTERNS } from './geometry/patterns';
import {
  ARCHITECTURAL_COMMISSIONS,
  ArchitecturalCommission,
  INITIAL_PROGRESS,
  STORE_GLAZES,
} from './game/gameData';
import {
  playCoinSound,
  playMissSound,
  playTileSnapSound,
  playVictoryChord,
} from './game/soundEffects';
import { Canvas2D } from './components/Canvas2D';
import { Preview3D } from './components/Preview3D';
import { PrintLab } from './components/PrintLab';
import { CodexModal } from './components/CodexModal';
import { ArchitectureCampaign } from './components/ArchitectureCampaign';
import { GuessPatternGame } from './components/GuessPatternGame';
import { ProceduralMonumentArt } from './components/ProceduralMonumentArt';
import { LangCode, TRANSLATIONS } from './i18n/translations';
import { AttractorConfig, AttractorFalloff, DEFAULT_ATTRACTOR_CONFIG } from './geometry/attractor';
import { polygonBounds, polygonToSvgPath } from './geometry/polygonOps';

type ScreenTab = 'atelier' | 'monuments' | 'practice';
type PracticeSubMode = 'pick-place' | 'guess';
type ViewMode = '2d' | '3d';
type BrushMode = 'single' | 'mirror4' | 'radial' | 'family';

/** All 13 traditional & royal mineral glazes unlocked immediately in v1 Architecture Studio */
const ALL_V1_GLAZES: MoroccanGlaze[] = [
  ...MOROCCAN_GLAZES,
  ...STORE_GLAZES.map((item) => item.glaze),
];

export const App: React.FC = () => {
  const [lang, setLang] = useState<LangCode>('en');
  const [screen, setScreen] = useState<ScreenTab>('atelier');
  const [practiceSubMode, setPracticeSubMode] = useState<PracticeSubMode>('pick-place');
  const t = TRANSLATIONS[lang];

  const [patternId, setPatternId] = useState<PatternId>('khatam-salib');
  const [settings, setSettings] = useState<PrintSettings>(DEFAULT_PRINT_SETTINGS);
  const [viewMode, setViewMode] = useState<ViewMode>('2d');
  const [selectedGlazeId, setSelectedGlazeId] = useState<string>('fez-cobalt');
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [brushMode, setBrushMode] = useState<BrushMode>('mirror4');
  const [showToleranceOverlay, setShowToleranceOverlay] = useState<boolean>(true);
  const [trayColorHex, setTrayColorHex] = useState<string>('#EDE4D3');
  const [codexOpen, setCodexOpen] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [attractor, setAttractor] = useState<AttractorConfig>(DEFAULT_ATTRACTOR_CONFIG);

  const [activeMonument, setActiveMonument] = useState<ArchitecturalCommission>(
    ARCHITECTURAL_COMMISSIONS[0]
  );
  const [completedMonuments, setCompletedMonuments] = useState<string[]>([]);
  const [tileColors, setTileColors] = useState<Record<string, string>>({});

  // Light geometric practice state (Pick & Place)
  const [placedTileIds, setPlacedTileIds] = useState<Set<string>>(new Set());
  const [streak, setStreak] = useState<number>(0);
  const [showHints, setShowHints] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'neutral' | 'good' | 'miss' }>({
    text: 'Pick a furmah piece from the tray and place it in its matching pocket.',
    tone: 'neutral',
  });

  const mosaic = useMemo(() => generateMosaic(patternId, settings), [patternId, settings]);

  useEffect(() => {
    const defaults: Record<string, string> = {};
    for (const tile of mosaic.tiles) {
      defaults[tile.id] = tile.defaultGlazeId;
    }
    setTileColors(defaults);
    setPlacedTileIds(new Set());
    setStreak(0);
    setSelectedRole(null);
  }, [mosaic]);

  const practiceComplete =
    screen === 'practice' &&
    practiceSubMode === 'pick-place' &&
    mosaic.tiles.length > 0 &&
    placedTileIds.size >= mosaic.tiles.length;

  useEffect(() => {
    if (practiceComplete) {
      playVictoryChord(muted);
      setCompletedMonuments((prev) =>
        prev.includes(activeMonument.id) ? prev : [...prev, activeMonument.id]
      );
    }
  }, [practiceComplete, activeMonument.id, muted]);

  const handleSettingsChange = (patch: Partial<PrintSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handlePatternSelect = (id: PatternId) => {
    const def = PATTERNS.find((p) => p.id === id);
    setPatternId(id);
    if (def) {
      setSettings((prev) => ({ ...prev, cellSizeMm: def.defaultCellSizeMm }));
    }
  };

  const handleOpenMonument = (monument: ArchitecturalCommission) => {
    setActiveMonument(monument);
    setPatternId(monument.patternId);
    const def = PATTERNS.find((p) => p.id === monument.patternId);
    setSettings((prev) => ({
      ...prev,
      cols: monument.cols,
      rows: monument.rows,
      cellSizeMm: def?.defaultCellSizeMm ?? prev.cellSizeMm,
    }));
    setViewMode('2d');
    setScreen('atelier');
  };

  const handleMoveAttractor = (id: string, u: number, v: number) => {
    setAttractor((prev) => ({
      ...prev,
      points: prev.points.map((p) => (p.id === id ? { ...p, u, v } : p)),
    }));
  };

  const handleAddAttractorPoint = () => {
    if (attractor.points.length >= 3) return;
    const presets = [
      { u: 0.25, v: 0.25 },
      { u: 0.78, v: 0.72 },
      { u: 0.22, v: 0.78 },
    ];
    const p = presets[attractor.points.length % presets.length];
    setAttractor((prev) => ({
      ...prev,
      enabled: true,
      points: [
        ...prev.points,
        { id: `att-${Date.now()}`, u: p.u, v: p.v, strength: 0.9, radius: 0.42 },
      ],
    }));
  };

  const handleResetTraditional = () => {
    const defaults: Record<string, string> = {};
    for (const tile of mosaic.tiles) {
      defaults[tile.id] = tile.defaultGlazeId;
    }
    setTileColors(defaults);
  };

  const handleRandomHarmonicPalette = () => {
    const palettes = [
      ['fez-cobalt', 'tadelakt-ivory', 'saffron-ochre', 'meknes-emerald'],
      ['marrakesh-terracotta', 'tadelakt-ivory', 'royal-gold-leaf', 'atlas-onyx'],
      ['chefchaouen-teal', 'atlas-lapis', 'tadelakt-ivory', 'saffron-ochre'],
      ['imperial-crimson', 'royal-gold-leaf', 'zellige-pearl', 'sahara-patina'],
    ];
    const pick = palettes[Math.floor(Math.random() * palettes.length)];
    const roles = Array.from(new Set(mosaic.tiles.map((tile) => tile.role)));
    const next: Record<string, string> = {};
    for (const tile of mosaic.tiles) {
      const rIdx = roles.indexOf(tile.role);
      const checker = Math.abs(tile.gridX + tile.gridY) % 2 === 0 ? 0 : 1;
      next[tile.id] = pick[(rIdx + (rIdx === 0 ? checker : 0)) % pick.length];
    }
    setTileColors(next);
  };

  const pickPlaceBins = useMemo(() => {
    const map = new Map<
      string,
      { key: string; role: string; roleLabel: string; glazeId: string; count: number; sample: FurmahTile }
    >();
    for (const tile of mosaic.tiles) {
      if (placedTileIds.has(tile.id)) continue;
      const gId = tileColors[tile.id] ?? tile.defaultGlazeId;
      const key = `${tile.role}::${gId}`;
      const existing = map.get(key);
      if (existing) {
        existing.count++;
      } else {
        map.set(key, {
          key,
          role: tile.role,
          roleLabel: tile.roleLabel,
          glazeId: gId,
          count: 1,
          sample: tile,
        });
      }
    }
    return Array.from(map.values());
  }, [mosaic.tiles, placedTileIds, tileColors]);

  const handleTileClick = (clicked: FurmahTile) => {
    if (screen === 'practice') {
      if (placedTileIds.has(clicked.id)) return;
      const targetGlaze = tileColors[clicked.id] ?? clicked.defaultGlazeId;
      const roleMatches = !selectedRole || selectedRole === clicked.role;
      if (selectedGlazeId === targetGlaze && roleMatches) {
        const nextPlaced = new Set(placedTileIds);
        nextPlaced.add(clicked.id);
        const nextStreak = streak + 1;
        setPlacedTileIds(nextPlaced);
        setStreak(nextStreak);
        playTileSnapSound(nextStreak, muted);
        setFeedback({ text: `${clicked.roleLabel} snapped (×${nextStreak})`, tone: 'good' });
      } else {
        const expected = ALL_V1_GLAZES.find((g) => g.id === targetGlaze);
        setStreak(0);
        playMissSound(muted);
        setFeedback({
          text: !roleMatches
            ? `Shape mismatch — pick ${clicked.roleLabel}`
            : `Try ${expected?.name ?? 'matching glaze'}`,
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
      for (const tile of mosaic.tiles) {
        if (tile.role === clicked.role) targets.push(tile);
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
      for (const tile of mosaic.tiles) {
        if (tile.role !== clicked.role) continue;
        for (const sp of symPoints) {
          if (Math.hypot(tile.centroid.x - sp.x, tile.centroid.y - sp.y) < tol) {
            targets.push(tile);
            break;
          }
        }
      }
    }

    playTileSnapSound(1, muted);
    setTileColors((prev) => {
      const next = { ...prev };
      for (const tile of targets) next[tile.id] = selectedGlazeId;
      return next;
    });
  };

  const activePattern = PATTERNS.find((p) => p.id === patternId) ?? PATTERNS[0];

  return (
    <div className="app-shell" dir={t.dir}>
      <div className="sebka-strip" />

      <header className="app-header">
        <div className="brand-lockup">
          <div className="brand-emblem" aria-hidden="true">
            <svg viewBox="0 0 36 36" width="26" height="26">
              <rect x="7" y="7" width="22" height="22" fill="none" stroke="#e5c687" strokeWidth="2.2" />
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
            <p className="brand-subtitle">{t.brandSubtitle}</p>
          </div>
        </div>

        <nav className="mode-tabs" aria-label="Primary navigation">
          <button
            className={`mode-tab ${screen === 'atelier' ? 'active' : ''}`}
            onClick={() => setScreen('atelier')}
          >
            <Palette size={14} />
            {t.navAtelier}
          </button>
          <button
            className={`mode-tab ${screen === 'monuments' ? 'active' : ''}`}
            onClick={() => setScreen('monuments')}
          >
            <Landmark size={14} />
            {t.navMonuments}
          </button>
          <button
            className={`mode-tab ${screen === 'practice' ? 'active' : ''}`}
            onClick={() => setScreen('practice')}
          >
            <Sparkles size={14} />
            {t.navGame}
          </button>
        </nav>

        <div className="header-actions">
          <div className="lang-switcher" role="group" aria-label="Language">
            {(['en', 'fr', 'es', 'ar'] as LangCode[]).map((code) => (
              <button
                key={code}
                className={`lang-btn ${lang === code ? 'active' : ''} ${code === 'ar' ? 'font-arabic' : ''}`}
                onClick={() => setLang(code)}
              >
                {TRANSLATIONS[code].langLabel}
              </button>
            ))}
          </div>
          <button
            className="btn-outline-gold"
            onClick={() => setMuted((m) => !m)}
            title={muted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
          <button className="btn-outline-gold" onClick={() => setCodexOpen(true)}>
            <BookOpen size={14} />
            {t.navCodex}
          </button>
        </div>
      </header>

      {screen === 'monuments' && (
        <ArchitectureCampaign
          progress={{ ...INITIAL_PROGRESS, completedCommissionIds: completedMonuments }}
          activeCommissionId={activeMonument.id}
          onStartCommission={handleOpenMonument}
          t={t}
        />
      )}

      {(screen === 'atelier' || screen === 'practice') && (
        <main className="workspace-grid">
          {/* LEFT PANEL: Patterns, Glazes, Symmetry, Computational Attractor */}
          <aside className="panel-card">
            <h2 className="panel-section-title">
              <span>{t.traditionalPatterns}</span>
              <span className="arabic-hint">الأشكال</span>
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
                    <span className="font-arabic" style={{ color: 'var(--brass-dark)', fontSize: '0.92rem' }}>
                      {p.arabicName}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <h2 className="panel-section-title" style={{ marginTop: 4 }}>
              <span>{t.mineralGlazes} ({ALL_V1_GLAZES.length})</span>
              <span className="arabic-hint">الألوان</span>
            </h2>

            <div className="glaze-grid">
              {ALL_V1_GLAZES.map((g) => (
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

            {screen === 'atelier' && (
              <>
                <h2 className="panel-section-title" style={{ marginTop: 4 }}>
                  <span>{t.symmetryBrush}</span>
                  <span className="arabic-hint">التناظر</span>
                </h2>
                <div className="pill-group">
                  <button
                    className={`pill-btn ${brushMode === 'single' ? 'active' : ''}`}
                    onClick={() => setBrushMode('single')}
                  >
                    {t.singleTile}
                  </button>
                  <button
                    className={`pill-btn ${brushMode === 'mirror4' ? 'active' : ''}`}
                    onClick={() => setBrushMode('mirror4')}
                  >
                    {t.mirror4}
                  </button>
                  <button
                    className={`pill-btn ${brushMode === 'radial' ? 'active' : ''}`}
                    onClick={() => setBrushMode('radial')}
                  >
                    {t.radial8}
                  </button>
                  <button
                    className={`pill-btn ${brushMode === 'family' ? 'active' : ''}`}
                    onClick={() => setBrushMode('family')}
                  >
                    {t.tileFamily}
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                  <button className="btn-secondary" style={{ flex: 1 }} onClick={handleRandomHarmonicPalette}>
                    <Wand2 size={14} />
                    {t.harmonyBtn}
                  </button>
                  <button className="btn-secondary" style={{ flex: 1 }} onClick={handleResetTraditional}>
                    <RotateCcw size={14} />
                    {t.classicBtn}
                  </button>
                </div>

                <h2 className="panel-section-title" style={{ marginTop: 6 }}>
                  <span>Attractor Field</span>
                  <span className="arabic-hint">حقل الجاذب</span>
                </h2>
                <div className="attractor-box">
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      className={`pill-btn ${attractor.enabled ? 'active' : ''}`}
                      style={{ flex: 1 }}
                      onClick={() => setAttractor((prev) => ({ ...prev, enabled: !prev.enabled }))}
                    >
                      {attractor.enabled ? 'Attractor ON' : 'Enable Attractor'}
                    </button>
                    {attractor.enabled && attractor.points.length < 3 && (
                      <button className="pill-btn" onClick={handleAddAttractorPoint}>
                        + Point
                      </button>
                    )}
                  </div>

                  {attractor.enabled && (
                    <>
                      <div className="pill-group" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                        {(['gaussian', 'ripple', 'linear'] as AttractorFalloff[]).map((f) => (
                          <button
                            key={f}
                            className={`pill-btn ${attractor.falloff === f ? 'active' : ''}`}
                            onClick={() => setAttractor((prev) => ({ ...prev, falloff: f }))}
                          >
                            {f}
                          </button>
                        ))}
                      </div>

                      <div className="control-row">
                        <div className="control-header">
                          <span className="control-label">3D Relief Amp</span>
                          <span className="control-value">+{attractor.heightAmpMm.toFixed(1)} mm</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={7.5}
                          step={0.3}
                          value={attractor.heightAmpMm}
                          onChange={(e) =>
                            setAttractor((prev) => ({
                              ...prev,
                              heightAmpMm: parseFloat(e.target.value),
                            }))
                          }
                        />
                      </div>

                      <button
                        className={`pill-btn ${attractor.colorInfluence ? 'active' : ''}`}
                        onClick={() =>
                          setAttractor((prev) => ({ ...prev, colorInfluence: !prev.colorInfluence }))
                        }
                      >
                        {attractor.colorInfluence ? 'Chromatic Gradient ON' : 'Chromatic Gradient OFF'}
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </aside>

          {/* CENTER STAGE: 2D Mosaic / 3D Snap-Fit / Light Practice */}
          <section className="stage-card">
            {screen === 'practice' && (
              <div className="commission-strip">
                <div className="commission-thumb" style={{ overflow: 'hidden' }}>
                  <ProceduralMonumentArt patternId={activePattern.id} variant="fountain" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--indigo)' }}>
                    {activePattern.name}{' '}
                    <span className="font-arabic" style={{ color: 'var(--brass-dark)' }}>
                      {activePattern.arabicName}
                    </span>
                  </div>
                </div>
                <div className="view-toggle">
                  <button
                    className={`view-btn ${practiceSubMode === 'pick-place' ? 'active' : ''}`}
                    onClick={() => setPracticeSubMode('pick-place')}
                  >
                    Pick &amp; Place
                  </button>
                  <button
                    className={`view-btn ${practiceSubMode === 'guess' ? 'active' : ''}`}
                    onClick={() => setPracticeSubMode('guess')}
                  >
                    Guess Pattern
                  </button>
                </div>
              </div>
            )}

            {screen === 'practice' && practiceSubMode === 'guess' ? (
              <GuessPatternGame
                onReward={(_d, _x, ok) => (ok ? playCoinSound(muted) : playMissSound(muted))}
              />
            ) : (
              <>
                <div className="stage-toolbar">
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--indigo)' }}>
                      {activePattern.name}
                    </h2>
                    <span className="font-arabic" style={{ color: 'var(--brass-dark)', fontSize: '1.1rem' }}>
                      {activePattern.arabicName}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {viewMode === '2d' && screen === 'atelier' && (
                      <button
                        className="btn-secondary"
                        onClick={() => setShowToleranceOverlay((v) => !v)}
                        style={
                          showToleranceOverlay
                            ? { borderColor: 'var(--emerald)', color: 'var(--emerald)' }
                            : undefined
                        }
                      >
                        <Compass size={14} />
                        {showToleranceOverlay ? 'Tolerance On' : 'Tolerance Off'}
                      </button>
                    )}

                    {screen === 'practice' && viewMode === '2d' && (
                      <button className="btn-secondary" onClick={() => setShowHints((v) => !v)}>
                        <Eye size={14} />
                        {showHints ? 'Hints On' : 'Blind Mode'}
                      </button>
                    )}

                    <div className="view-toggle">
                      <button
                        className={`view-btn ${viewMode === '2d' ? 'active' : ''}`}
                        onClick={() => setViewMode('2d')}
                      >
                        <Grid size={14} />
                        {t.view2d}
                      </button>
                      <button
                        className={`view-btn ${viewMode === '3d' ? 'active' : ''}`}
                        onClick={() => setViewMode('3d')}
                      >
                        <Box size={14} />
                        {t.view3d}
                      </button>
                    </div>
                  </div>
                </div>

                {screen === 'practice' && (
                  <div className={`hud-feedback ${feedback.tone}`} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{feedback.text}</span>
                    <span>
                      {placedTileIds.size} / {mosaic.tiles.length}
                    </span>
                  </div>
                )}

                {screen === 'practice' && viewMode === '2d' && pickPlaceBins.length > 0 && (
                  <div className="pick-tray">
                    <span className="pick-tray-label">PICK FURMAH:</span>
                    {pickPlaceBins.map((bin) => {
                      const glaze = ALL_V1_GLAZES.find((g) => g.id === bin.glazeId) ?? ALL_V1_GLAZES[0];
                      const bBox = polygonBounds(bin.sample.polygon);
                      const active =
                        selectedGlazeId === bin.glazeId &&
                        (selectedRole === null || selectedRole === bin.role);
                      return (
                        <button
                          key={bin.key}
                          className={`furmah-pick-card ${active ? 'active' : ''}`}
                          onClick={() => {
                            setSelectedGlazeId(bin.glazeId);
                            setSelectedRole(bin.role);
                          }}
                        >
                          <svg
                            width="28"
                            height="28"
                            viewBox={`${bBox.minX - 1} ${bBox.minY - 1} ${bBox.width + 2} ${bBox.height + 2}`}
                          >
                            <path
                              d={polygonToSvgPath(bin.sample.polygon)}
                              fill={glaze.hex}
                              stroke="#e5c687"
                              strokeWidth={0.8}
                            />
                          </svg>
                          <div style={{ textAlign: 'left', lineHeight: 1.15 }}>
                            <div style={{ fontSize: '0.73rem', fontWeight: 700 }}>{bin.roleLabel}</div>
                            <div style={{ fontSize: '0.66rem', color: '#e5c687' }}>×{bin.count}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {viewMode === '2d' ? (
                  <Canvas2D
                    mosaic={mosaic}
                    settings={settings}
                    tileColors={tileColors}
                    mode={screen === 'practice' ? 'challenge' : 'atelier'}
                    placedTileIds={placedTileIds}
                    showToleranceOverlay={showToleranceOverlay}
                    showChallengeHints={showHints}
                    onTileClick={handleTileClick}
                    trayColorHex={trayColorHex}
                    allGlazes={ALL_V1_GLAZES}
                    attractor={screen === 'atelier' ? attractor : undefined}
                    onMoveAttractor={handleMoveAttractor}
                  />
                ) : (
                  <Preview3D
                    mosaic={mosaic}
                    settings={settings}
                    tileColors={tileColors}
                    trayColorHex={trayColorHex}
                    onTrayColorChange={setTrayColorHex}
                    allGlazes={ALL_V1_GLAZES}
                    attractor={screen === 'atelier' ? attractor : undefined}
                  />
                )}
              </>
            )}
          </section>

          {/* RIGHT PANEL: Bambu P1S Glue-Free PLA Print Lab */}
          <PrintLab
            mosaic={mosaic}
            settings={settings}
            tileColors={tileColors}
            onSettingsChange={handleSettingsChange}
            allGlazes={ALL_V1_GLAZES}
            attractor={screen === 'atelier' ? attractor : undefined}
          />
        </main>
      )}

      <CodexModal open={codexOpen} onClose={() => setCodexOpen(false)} />
    </div>
  );
};
