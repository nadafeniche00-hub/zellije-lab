import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Box,
  Coins,
  Compass,
  Eye,
  Grid,
  Hammer,
  Landmark,
  Palette,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trophy,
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
  getMaalemLevel,
  loadProgress,
  PlayerProgress,
  saveProgress,
  STORE_GLAZES,
  StoreFrameItem,
  StoreGlazeItem,
  StoreToolItem,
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
import { SoukStore } from './components/SoukStore';
import { GuessPatternGame } from './components/GuessPatternGame';
import { SagaMapMode } from './components/SagaMapMode';
import { ProceduralMonumentArt } from './components/ProceduralMonumentArt';
import { ACHIEVEMENTS, SagaMapNode } from './game/sagaData';
import { LangCode, TRANSLATIONS } from './i18n/translations';
import { AttractorConfig, AttractorFalloff, DEFAULT_ATTRACTOR_CONFIG } from './geometry/attractor';
import { polygonBounds, polygonToSvgPath } from './geometry/polygonOps';

type ScreenTab = 'saga' | 'campaign' | 'challenge' | 'atelier' | 'souk';
type ChallengeSubMode = 'pick-place' | 'guess';
type ViewMode = '2d' | '3d';
type BrushMode = 'single' | 'mirror4' | 'radial' | 'family';

export const App: React.FC = () => {
  const [lang, setLang] = useState<LangCode>('en');
  const [screen, setScreen] = useState<ScreenTab>('saga');
  const [challengeSubMode, setChallengeSubMode] = useState<ChallengeSubMode>('pick-place');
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

  // Persistent Game Progress (Dirhams, XP, Unlocked Glazes, Frames, Tools, Restored Monuments)
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [activeCommission, setActiveCommission] = useState<ArchitecturalCommission>(
    ARCHITECTURAL_COMMISSIONS[0]
  );

  // Tile colors map (tile.id -> glazeId)
  const [tileColors, setTileColors] = useState<Record<string, string>>({});

  // Maâlem Challenge game state
  const [placedTileIds, setPlacedTileIds] = useState<Set<string>>(new Set());
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [showChallengeHints, setShowChallengeHints] = useState<boolean>(true);
  const [compassBoostUntil, setCompassBoostUntil] = useState<number>(0);
  const [royalSealActive, setRoyalSealActive] = useState<boolean>(false);
  const [commissionRewardClaimed, setCommissionRewardClaimed] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'neutral' | 'good' | 'miss' }>({
    text: 'Select a mineral glaze and snap matching furmah tiles into the monument mortar bed!',
    tone: 'neutral',
  });

  // Save progress automatically
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // All available glazes = starter 8 + unlocked Souk glazes
  const availableGlazes: MoroccanGlaze[] = useMemo(() => {
    const unlocked = STORE_GLAZES.filter((item) =>
      progress.ownedGlazeIds.includes(item.glaze.id)
    ).map((item) => item.glaze);
    return [...MOROCCAN_GLAZES, ...unlocked];
  }, [progress.ownedGlazeIds]);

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
    setCommissionRewardClaimed(false);
  }, [mosaic]);

  const challengeComplete =
    screen === 'challenge' &&
    mosaic.tiles.length > 0 &&
    placedTileIds.size >= mosaic.tiles.length;

  // Award Dirhams & XP once when a monument commission is completed
  const prevCompleteRef = useRef(false);
  useEffect(() => {
    if (challengeComplete && !prevCompleteRef.current && !commissionRewardClaimed) {
      prevCompleteRef.current = true;
      setCommissionRewardClaimed(true);
      playVictoryChord(muted);

      const mult = royalSealActive ? 2 : 1;
      const earnedDirhams = activeCommission.rewardDirhams * mult;
      const earnedXp = activeCommission.rewardXp;

      setProgress((prev) => ({
        ...prev,
        dirhams: prev.dirhams + earnedDirhams,
        xp: prev.xp + earnedXp,
        completedCommissionIds: prev.completedCommissionIds.includes(activeCommission.id)
          ? prev.completedCommissionIds
          : [...prev.completedCommissionIds, activeCommission.id],
      }));

      setFeedback({
        text: `Monument Restored! Earned ◈ +${earnedDirhams} Dirhams & +${earnedXp} XP!`,
        tone: 'good',
      });
      setRoyalSealActive(false);
    } else if (!challengeComplete) {
      prevCompleteRef.current = false;
    }
  }, [challengeComplete, commissionRewardClaimed, activeCommission, royalSealActive, muted]);

  // Challenge timer
  useEffect(() => {
    if (screen !== 'challenge' || challengeComplete) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [screen, challengeComplete]);

  // Compass boost auto-clear
  const compassActive = compassBoostUntil > Date.now();
  useEffect(() => {
    if (!compassActive) return;
    const id = setTimeout(() => setCompassBoostUntil(0), Math.max(0, compassBoostUntil - Date.now()));
    return () => clearTimeout(id);
  }, [compassActive, compassBoostUntil]);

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

  const handleStartCommission = (commission: ArchitecturalCommission) => {
    setActiveCommission(commission);
    setPatternId(commission.patternId);
    const def = PATTERNS.find((p) => p.id === commission.patternId);
    setSettings((prev) => ({
      ...prev,
      cols: commission.cols,
      rows: commission.rows,
      cellSizeMm: def?.defaultCellSizeMm ?? prev.cellSizeMm,
    }));
    setPlacedTileIds(new Set());
    setStreak(0);
    setElapsedSec(0);
    setCommissionRewardClaimed(false);
    setViewMode('2d');
    setScreen('challenge');
    setFeedback({
      text: `Restoring ${commission.title} (${commission.city}) — match the traditional mineral glazes!`,
      tone: 'neutral',
    });
  };

  const handleUseMenqachChisel = () => {
    if (screen !== 'challenge' || challengeComplete) return;
    if ((progress.tools['menqach-chisel'] ?? 0) <= 0) return;

    const unplaced = mosaic.tiles.filter((t) => !placedTileIds.has(t.id));
    if (unplaced.length === 0) return;

    const toSnap = unplaced.slice(0, 3);
    const nextPlaced = new Set(placedTileIds);
    toSnap.forEach((t) => nextPlaced.add(t.id));

    setPlacedTileIds(nextPlaced);
    setStreak((s) => s + toSnap.length);
    setScore((s) => s + toSnap.length * 75);
    setProgress((prev) => ({
      ...prev,
      tools: {
        ...prev.tools,
        'menqach-chisel': Math.max(0, prev.tools['menqach-chisel'] - 1),
      },
    }));
    playTileSnapSound(streak + 3, muted);
    setFeedback({
      text: `Brass Menqach Chisel snapped ${toSnap.length} furmah tiles cleanly!`,
      tone: 'good',
    });
  };

  const handleUseCompass = () => {
    if (screen !== 'challenge' || challengeComplete) return;
    if ((progress.tools['architect-compass'] ?? 0) <= 0) return;

    setCompassBoostUntil(Date.now() + 10000);
    setProgress((prev) => ({
      ...prev,
      tools: {
        ...prev.tools,
        'architect-compass': Math.max(0, prev.tools['architect-compass'] - 1),
      },
    }));
    playCoinSound(muted);
    setFeedback({
      text: "Architect's Compass active — blueprint illuminated for 10 seconds!",
      tone: 'good',
    });
  };

  const handleUseRoyalSeal = () => {
    if (screen !== 'challenge' || challengeComplete || royalSealActive) return;
    if ((progress.tools['royal-seal'] ?? 0) <= 0) return;

    setRoyalSealActive(true);
    setProgress((prev) => ({
      ...prev,
      tools: {
        ...prev.tools,
        'royal-seal': Math.max(0, prev.tools['royal-seal'] - 1),
      },
    }));
    playCoinSound(muted);
    setFeedback({
      text: 'Royal Dirham Seal stamped — 2× Dirham bounty on monument completion!',
      tone: 'good',
    });
  };

  const handleBuyGlaze = (item: StoreGlazeItem) => {
    if (progress.dirhams < item.price || progress.ownedGlazeIds.includes(item.glaze.id)) return;
    playCoinSound(muted);
    setProgress((prev) => ({
      ...prev,
      dirhams: prev.dirhams - item.price,
      ownedGlazeIds: [...prev.ownedGlazeIds, item.glaze.id],
    }));
    setSelectedGlazeId(item.glaze.id);
  };

  const handleBuyFrame = (item: StoreFrameItem) => {
    if (progress.dirhams < item.price || progress.ownedFrameIds.includes(item.id)) return;
    playCoinSound(muted);
    setProgress((prev) => ({
      ...prev,
      dirhams: prev.dirhams - item.price,
      ownedFrameIds: [...prev.ownedFrameIds, item.id],
    }));
    setTrayColorHex(item.trayHex);
  };

  const handleEquipFrame = (item: StoreFrameItem) => {
    setTrayColorHex(item.trayHex);
    playTileSnapSound(2, muted);
  };

  const handleBuyTool = (item: StoreToolItem) => {
    if (progress.dirhams < item.price) return;
    playCoinSound(muted);
    setProgress((prev) => ({
      ...prev,
      dirhams: prev.dirhams - item.price,
      tools: {
        ...prev.tools,
        [item.id]: (prev.tools[item.id] ?? 0) + 1,
      },
    }));
  };

  const handleExportBonus = () => {
    playCoinSound(muted);
    setProgress((prev) => ({
      ...prev,
      dirhams: prev.dirhams + 25,
      stlExportsCount: prev.stlExportsCount + 1,
    }));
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
      const checker = Math.abs(t.gridX + t.gridY) % 2 === 0 ? 0 : 1;
      const glaze = pick[(rIdx + (rIdx === 0 ? checker : 0)) % pick.length];
      next[t.id] = glaze;
    }
    setTileColors(next);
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

  const handleNodeConquered = (node: SagaMapNode) => {
    setProgress((prev) => {
      const nextNodes = prev.conqueredNodeIds.includes(node.id)
        ? prev.conqueredNodeIds
        : [...prev.conqueredNodeIds, node.id];
      const nextPotions = prev.unlockedPotionIds.includes(node.rewardPotionId)
        ? prev.unlockedPotionIds
        : [...prev.unlockedPotionIds, node.rewardPotionId];

      const nextAch = new Set(prev.unlockedAchievementIds);
      let bonusDirhams = 0;
      const grant = (achId: string) => {
        if (!nextAch.has(achId)) {
          nextAch.add(achId);
          const def = ACHIEVEMENTS.find((a) => a.id === achId);
          if (def) bonusDirhams += def.rewardDirhams;
        }
      };

      if (nextNodes.includes('node-volubilis')) grant('ach-spolia');
      if (nextPotions.length >= 3) grant('ach-alchemist');
      if (nextNodes.includes('node-sale-corsair')) grant('ach-corsair');
      if (nextNodes.includes('node-hassan-ii')) grant('ach-golden-furmah');

      return {
        ...prev,
        dirhams: prev.dirhams + node.rewardDirhams + bonusDirhams,
        xp: prev.xp + node.rewardXp,
        conqueredNodeIds: nextNodes,
        unlockedPotionIds: nextPotions,
        unlockedAchievementIds: Array.from(nextAch),
      };
    });
  };

  const handleGuessReward = (dirhams: number, xp: number, isCorrect: boolean) => {
    if (isCorrect) {
      playCoinSound(muted);
      setProgress((prev) => ({
        ...prev,
        dirhams: prev.dirhams + dirhams,
        xp: prev.xp + xp,
      }));
    } else {
      playMissSound(muted);
    }
  };

  // Unique Pick & Place furmah piece bins (role + glaze) remaining in the active monument
  const pickPlaceBins = useMemo(() => {
    const map = new Map<
      string,
      { key: string; role: string; roleLabel: string; arabicLabel: string; glazeId: string; count: number; sample: FurmahTile }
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
          arabicLabel: tile.arabicLabel,
          glazeId: gId,
          count: 1,
          sample: tile,
        });
      }
    }
    return Array.from(map.values());
  }, [mosaic.tiles, placedTileIds, tileColors]);

  const handleTileClick = (clicked: FurmahTile) => {
    if (screen === 'challenge') {
      if (placedTileIds.has(clicked.id)) return;
      const targetGlaze = tileColors[clicked.id] ?? clicked.defaultGlazeId;
      const roleMatches = !selectedRole || selectedRole === clicked.role;
      if (selectedGlazeId === targetGlaze && roleMatches) {
        const nextPlaced = new Set(placedTileIds);
        nextPlaced.add(clicked.id);
        const nextStreak = streak + 1;
        const mult = Math.min(5, 1 + Math.floor(nextStreak / 3));
        const pts = 50 * mult;
        const coinDrop = 5 * mult;
        setPlacedTileIds(nextPlaced);
        setStreak(nextStreak);
        setScore((s) => s + pts);
        setProgress((prev) => ({ ...prev, dirhams: prev.dirhams + coinDrop }));
        playTileSnapSound(nextStreak, muted);
        setFeedback({
          text: `Snap! ${clicked.roleLabel} locked (+${pts} pts · ◈ +${coinDrop} · ×${mult})`,
          tone: 'good',
        });
      } else {
        const expected = availableGlazes.find((g) => g.id === targetGlaze);
        setStreak(0);
        playMissSound(muted);
        setFeedback({
          text: !roleMatches
            ? `Shape mismatch — pick ${clicked.roleLabel}`
            : `Try ${expected?.name ?? 'another glaze'}`,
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

    playTileSnapSound(1, muted);
    setTileColors((prev) => {
      const next = { ...prev };
      for (const t of targets) {
        next[t.id] = selectedGlazeId;
      }
      return next;
    });
  };

  const activePattern = PATTERNS.find((p) => p.id === patternId) ?? PATTERNS[0];
  const levelInfo = getMaalemLevel(progress.xp);
  const formatTime = (sec: number) =>
    `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className="app-shell" dir={t.dir}>
      <div className="sebka-strip" />

      <header className="app-header">
        <div className="brand-lockup">
          <div className="brand-emblem" aria-hidden="true">
            <svg viewBox="0 0 36 36" width="26" height="26">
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
            <p className="brand-subtitle">{t.brandSubtitle}</p>
          </div>
        </div>

        <nav className="mode-tabs" aria-label="Primary navigation">
          <button
            className={`mode-tab ${screen === 'saga' ? 'active' : ''}`}
            onClick={() => setScreen('saga')}
          >
            <Compass size={14} />
            Saga Map
          </button>
          <button
            className={`mode-tab ${screen === 'campaign' ? 'active' : ''}`}
            onClick={() => setScreen('campaign')}
          >
            <Landmark size={14} />
            {t.navMonuments}
          </button>
          <button
            className={`mode-tab ${screen === 'challenge' ? 'active' : ''}`}
            onClick={() => setScreen('challenge')}
          >
            <Trophy size={14} />
            {t.navGame}
          </button>
          <button
            className={`mode-tab ${screen === 'atelier' ? 'active' : ''}`}
            onClick={() => setScreen('atelier')}
          >
            <Palette size={14} />
            {t.navAtelier}
          </button>
          <button
            className={`mode-tab ${screen === 'souk' ? 'active' : ''}`}
            onClick={() => setScreen('souk')}
          >
            <ShoppingBag size={14} />
            {t.navSouk}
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
          <div className="rank-pill" title={`${progress.xp} XP`}>
            <span>Lv.{levelInfo.level}</span>
            <span>{levelInfo.title}</span>
          </div>
          <div className="treasury-pill" title="Atelier Dirhams — Spend in the Souk Store">
            <Coins size={14} color="#e5c687" />
            <span>◈ {progress.dirhams}</span>
          </div>
          <button
            className="btn-outline-gold"
            onClick={() => setMuted((m) => !m)}
            title={muted ? 'Unmute Ceramic Audio' : 'Mute Ceramic Audio'}
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
          <button className="btn-outline-gold" onClick={() => setCodexOpen(true)}>
            <BookOpen size={14} />
            {t.navCodex}
          </button>
        </div>
      </header>

      {screen === 'saga' && (
        <SagaMapMode
          conqueredNodeIds={progress.conqueredNodeIds}
          unlockedPotionIds={progress.unlockedPotionIds}
          unlockedAchievementIds={progress.unlockedAchievementIds}
          onNodeConquered={handleNodeConquered}
          onSoundSnap={() => playTileSnapSound(3, muted)}
          onSoundMiss={() => playMissSound(muted)}
          onSoundVictory={() => playVictoryChord(muted)}
        />
      )}

      {screen === 'campaign' && (
        <ArchitectureCampaign
          progress={progress}
          activeCommissionId={activeCommission.id}
          onStartCommission={handleStartCommission}
          t={t}
        />
      )}

      {screen === 'souk' && (
        <SoukStore
          progress={progress}
          activeTrayHex={trayColorHex}
          onBuyGlaze={handleBuyGlaze}
          onBuyFrame={handleBuyFrame}
          onEquipFrame={handleEquipFrame}
          onBuyTool={handleBuyTool}
          t={t}
        />
      )}

      {(screen === 'challenge' || screen === 'atelier') && (
        <main className="workspace-grid">
          {/* LEFT PANEL: Moroccan Patterns & Mineral Glazes */}
          <aside className="panel-card">
            <h2 className="panel-section-title">
              <span>Traditional Patterns</span>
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
                    <span className="font-arabic" style={{ color: 'var(--brass-dark)', fontSize: '0.9rem' }}>
                      {p.arabicName}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <h2 className="panel-section-title" style={{ marginTop: 4 }}>
              <span>Mineral Glazes ({availableGlazes.length})</span>
              <span className="arabic-hint">الألوان</span>
            </h2>

            <div className="glaze-grid">
              {availableGlazes.map((g) => (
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

                <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                  <button
                    className="btn-secondary"
                    style={{ flex: 1 }}
                    onClick={handleRandomHarmonicPalette}
                  >
                    <Wand2 size={14} />
                    {t.harmonyBtn}
                  </button>
                  <button
                    className="btn-secondary"
                    style={{ flex: 1 }}
                    onClick={handleResetTraditional}
                  >
                    <RotateCcw size={14} />
                    {t.classicBtn}
                  </button>
                </div>

                {/* Computational Attractor Field Controls */}
                <h2 className="panel-section-title" style={{ marginTop: 6 }}>
                  <span>Attractor Field</span>
                  <span className="arabic-hint">حقل الجاذب</span>
                </h2>
                <div className="attractor-box">
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      className={`pill-btn ${attractor.enabled ? 'active' : ''}`}
                      style={{ flex: 1 }}
                      onClick={() =>
                        setAttractor((prev) => ({ ...prev, enabled: !prev.enabled }))
                      }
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
                          setAttractor((prev) => ({
                            ...prev,
                            colorInfluence: !prev.colorInfluence,
                          }))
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

          {/* CENTER STAGE: 2D Mosaic Game / 3D Snap-Fit Assembly */}
          <section className="stage-card">
            {screen === 'challenge' && (
              <div className="commission-strip">
                <div className="commission-thumb" style={{ overflow: 'hidden' }}>
                  <ProceduralMonumentArt patternId={activeCommission.patternId} variant="fountain" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--brass-dark)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Active Architectural Commission · {activeCommission.city}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--indigo)' }}>
                    {activeCommission.title}{' '}
                    <span className="font-arabic" style={{ color: 'var(--brass-dark)' }}>
                      {activeCommission.arabicTitle}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <div className="view-toggle">
                    <button
                      className={`view-btn ${challengeSubMode === 'pick-place' ? 'active' : ''}`}
                      onClick={() => setChallengeSubMode('pick-place')}
                    >
                      Pick &amp; Place
                    </button>
                    <button
                      className={`view-btn ${challengeSubMode === 'guess' ? 'active' : ''}`}
                      onClick={() => setChallengeSubMode('guess')}
                    >
                      Guess Pattern
                    </button>
                  </div>
                  <button className="btn-secondary" onClick={() => setScreen('campaign')}>
                    <Landmark size={13} />
                  </button>
                </div>
              </div>
            )}

            {screen === 'challenge' && challengeSubMode === 'guess' ? (
              <GuessPatternGame onReward={handleGuessReward} />
            ) : (
              <>

            <div className="stage-toolbar">
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <h2 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--indigo)' }}>
                    {activePattern.name}
                  </h2>
                  <span className="font-arabic" style={{ color: 'var(--brass-dark)', fontSize: '1.08rem' }}>
                    {activePattern.arabicName}
                  </span>
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                  {activePattern.description}
                </div>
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

                {screen === 'challenge' && viewMode === '2d' && (
                  <button
                    className="btn-secondary"
                    onClick={() => setShowChallengeHints((v) => !v)}
                  >
                    <Eye size={14} />
                    {showChallengeHints ? 'Blueprint Hints' : 'Master Blind'}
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

            {/* Maâlem Challenge HUD + Toolbelt */}
            {screen === 'challenge' && (
              <div className="game-hud">
                <div className="hud-top-row">
                  <div className="hud-stats">
                    <div className="hud-stat">
                      <span className="hud-stat-label">Score</span>
                      <span className="hud-stat-val">{score}</span>
                    </div>
                    <div className="hud-stat">
                      <span className="hud-stat-label">Streak</span>
                      <span className="hud-stat-val">×{Math.min(5, 1 + Math.floor(streak / 3))}</span>
                    </div>
                    <div className="hud-stat">
                      <span className="hud-stat-label">Restored</span>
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

                <div className="toolbelt-row">
                  <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.09em', color: 'var(--brass-light)', fontWeight: 700 }}>
                    Maâlem Satchel:
                  </span>
                  <button
                    className="tool-btn"
                    disabled={(progress.tools['menqach-chisel'] ?? 0) <= 0 || challengeComplete}
                    onClick={handleUseMenqachChisel}
                  >
                    <Hammer size={13} />
                    Menqach Auto-Snap ×3 ({progress.tools['menqach-chisel'] ?? 0})
                  </button>
                  <button
                    className={`tool-btn ${compassActive ? 'active-boost' : ''}`}
                    disabled={(progress.tools['architect-compass'] ?? 0) <= 0 || challengeComplete}
                    onClick={handleUseCompass}
                  >
                    <Compass size={13} />
                    Compass Reveal ({progress.tools['architect-compass'] ?? 0})
                  </button>
                  <button
                    className={`tool-btn ${royalSealActive ? 'active-boost' : ''}`}
                    disabled={
                      (progress.tools['royal-seal'] ?? 0) <= 0 ||
                      royalSealActive ||
                      challengeComplete
                    }
                    onClick={handleUseRoyalSeal}
                  >
                    <Sparkles size={13} />
                    {royalSealActive
                      ? '2× Dirham Seal Active!'
                      : `2× Dirham Seal (${progress.tools['royal-seal'] ?? 0})`}
                  </button>
                  <button
                    className="tool-btn"
                    style={{ marginLeft: 'auto' }}
                    onClick={() => setScreen('souk')}
                  >
                    <ShoppingBag size={13} />
                    Visit Souk
                  </button>
                </div>
              </div>
            )}

            {challengeComplete && (
              <div className="victory-banner">
                <div>
                  <strong
                    style={{
                      color: 'var(--emerald)',
                      fontSize: '0.94rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Sparkles size={16} />
                    {activeCommission.title} Restored! Ready to print on your Bambu P1S.
                  </strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                    Export your glue-free `.stl` plates on the right (+25 ◈ bonus), visit the Souk
                    Store, or restore the next monument.
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn-secondary" onClick={() => setScreen('souk')}>
                    Spend Dirhams
                  </button>
                  <button className="btn-arch-primary" onClick={() => setScreen('campaign')}>
                    Next Monument →
                  </button>
                </div>
              </div>
            )}

            {/* Pick & Place Furmah Tray (in Maâlem Game) */}
            {screen === 'challenge' && viewMode === '2d' && pickPlaceBins.length > 0 && (
              <div className="pick-tray">
                <span className="pick-tray-label">PICK FURMAH:</span>
                {pickPlaceBins.map((bin) => {
                  const glaze = availableGlazes.find((g) => g.id === bin.glazeId) ?? availableGlazes[0];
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
                mode={screen === 'challenge' ? 'challenge' : 'atelier'}
                placedTileIds={placedTileIds}
                showToleranceOverlay={showToleranceOverlay}
                showChallengeHints={showChallengeHints || compassActive}
                onTileClick={handleTileClick}
                trayColorHex={trayColorHex}
                allGlazes={availableGlazes}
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
                allGlazes={availableGlazes}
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
            allGlazes={availableGlazes}
            onExportBonus={handleExportBonus}
            attractor={screen === 'atelier' ? attractor : undefined}
          />
        </main>
      )}

      <CodexModal open={codexOpen} onClose={() => setCodexOpen(false)} />
    </div>
  );
};
