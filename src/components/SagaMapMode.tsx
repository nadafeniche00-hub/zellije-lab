import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  FlaskConical,
  Lock,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  SAGA_MAP_NODES,
  SagaMapNode,
  SECRET_POTIONS,
} from '../game/sagaData';
import { DEFAULT_PRINT_SETTINGS, MOROCCAN_GLAZES } from '../geometry/types';
import { generateMosaic } from '../geometry/patterns';
import { polygonToSvgPath } from '../geometry/polygonOps';

interface SagaMapModeProps {
  conqueredNodeIds: string[];
  unlockedPotionIds: string[];
  unlockedAchievementIds: string[];
  onNodeConquered: (node: SagaMapNode) => void;
  onSoundSnap: () => void;
  onSoundMiss: () => void;
  onSoundVictory: () => void;
}

type EncounterStage = 'map' | 'crack-code' | 'battle' | 'victory';

const glazeHex = new Map(MOROCCAN_GLAZES.map((g) => [g.id, g.hex]));

export const SagaMapMode: React.FC<SagaMapModeProps> = ({
  conqueredNodeIds,
  unlockedPotionIds,
  unlockedAchievementIds,
  onNodeConquered,
  onSoundSnap,
  onSoundMiss,
  onSoundVictory,
}) => {
  const [selectedNode, setSelectedNode] = useState<SagaMapNode>(SAGA_MAP_NODES[0]);
  const [stage, setStage] = useState<EncounterStage>('map');
  const [codeSolved, setCodeSolved] = useState(false);
  const [codeError, setCodeError] = useState(false);

  // Battle state
  const [playerHp, setPlayerHp] = useState(100);
  const [enemyHp, setEnemyHp] = useState(100);
  const [battleLog, setBattleLog] = useState<string>('');

  const isNodeUnlocked = (node: SagaMapNode) =>
    !node.requiresNodeId || conqueredNodeIds.includes(node.requiresNodeId);

  const nodeMosaic = useMemo(
    () =>
      generateMosaic(selectedNode.patternId, {
        ...DEFAULT_PRINT_SETTINGS,
        cols: 2,
        rows: 2,
        cellSizeMm: 40,
      }),
    [selectedNode.patternId]
  );

  const startNodeEncounter = (node: SagaMapNode) => {
    if (!isNodeUnlocked(node)) return;
    setSelectedNode(node);
    setCodeSolved(false);
    setCodeError(false);
    setPlayerHp(100);
    setEnemyHp(node.enemy.maxHp);
    setBattleLog(node.enemy.taunt);
    setStage('crack-code');
  };

  const handleAnswerCode = (idx: number) => {
    if (idx === selectedNode.correctOptionIdx) {
      onSoundSnap();
      setCodeSolved(true);
      setCodeError(false);
    } else {
      onSoundMiss();
      setCodeError(true);
    }
  };

  const handleGeometricStrike = () => {
    const dmg = 26 + Math.floor(Math.random() * 10);
    const nextEnemy = Math.max(0, enemyHp - dmg);
    setEnemyHp(nextEnemy);
    onSoundSnap();

    if (nextEnemy <= 0) {
      onSoundVictory();
      onNodeConquered(selectedNode);
      setStage('victory');
      return;
    }

    const counter = 12 + Math.floor(Math.random() * 10);
    const nextPlayer = Math.max(10, playerHp - counter);
    setPlayerHp(nextPlayer);
    setBattleLog(`Khatam Strike -${dmg} HP · ${selectedNode.enemy.name} counters -${counter} HP`);
  };

  const handleUsePotion = (potionId: string) => {
    const pot = SECRET_POTIONS.find((p) => p.id === potionId);
    if (!pot) return;
    const isWeakness = selectedNode.enemy.weaknessPotionId === pot.id;
    const dmg = Math.round(pot.damage * (isWeakness ? 1.5 : 1.0));
    const nextEnemy = Math.max(0, enemyHp - dmg);
    const nextPlayer = Math.min(100, playerHp + pot.heal);
    setEnemyHp(nextEnemy);
    setPlayerHp(nextPlayer);
    onSoundSnap();

    if (nextEnemy <= 0) {
      onSoundVictory();
      onNodeConquered(selectedNode);
      setStage('victory');
      return;
    }

    const counter = 10 + Math.floor(Math.random() * 8);
    setPlayerHp(Math.max(10, nextPlayer - counter));
    setBattleLog(
      `${pot.name}${isWeakness ? ' (WEAKNESS ×1.5!)' : ''} -${dmg} HP${
        pot.heal > 0 ? ` · +${pot.heal} HP` : ''
      }`
    );
  };

  const activePotions = SECRET_POTIONS.filter((p) => unlockedPotionIds.includes(p.id));
  const rewardPotion = SECRET_POTIONS.find((p) => p.id === selectedNode.rewardPotionId);

  return (
    <div className="campaign-shell">
      {/* Top Compact Status Strip: Shards, Potions, Achievements */}
      <div className="saga-status-bar">
        <div className="saga-pill">
          <Compass size={15} color="#e5c687" />
          <span>
            Golden Furmah Shards: <strong>{conqueredNodeIds.length}/{SAGA_MAP_NODES.length}</strong>
          </span>
        </div>
        <div className="saga-pill">
          <FlaskConical size={15} color="#7fe0be" />
          <span>
            Secret Potions: <strong>{unlockedPotionIds.length}/{SECRET_POTIONS.length}</strong>
          </span>
        </div>
        <div className="saga-pill">
          <Award size={15} color="#e5c687" />
          <span>
            Achievements: <strong>{unlockedAchievementIds.length}/{ACHIEVEMENTS.length}</strong>
          </span>
        </div>
        {stage !== 'map' && (
          <button className="btn-outline-gold" style={{ marginLeft: 'auto' }} onClick={() => setStage('map')}>
            ← Back to Morocco Map
          </button>
        )}
      </div>

      {stage === 'map' && (
        <div className="saga-map-layout">
          {/* Interactive Stylized Morocco Historical-Cyberpunk Lattice Map */}
          <div className="map-frame">
            <svg viewBox="0 0 920 500" className="morocco-map-svg">
              <defs>
                <pattern id="lattice-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(197,147,58,0.14)" strokeWidth="0.8" />
                </pattern>
              </defs>

              {/* Atlantic Ocean & Lattice Grid */}
              <rect x="0" y="0" width="920" height="500" fill="#102335" />
              <rect x="0" y="0" width="920" height="500" fill="url(#lattice-grid)" />

              {/* Stylized Morocco Coastline & Atlas Silhouette */}
              <path
                d="M 380 48 L 520 58 L 690 95 L 820 150 L 845 310 L 660 445 L 430 465 L 220 435 L 255 320 L 295 225 L 350 155 Z"
                fill="#1d3850"
                stroke="#c5933a"
                strokeWidth="2"
              />
              {/* Atlas Mountain Ridge Hint */}
              <path
                d="M 280 390 L 420 330 L 580 265 L 740 205"
                fill="none"
                stroke="rgba(229,198,135,0.28)"
                strokeWidth="2"
                strokeDasharray="6 6"
              />

              {/* Atlantic Label */}
              <text x="115" y="185" fill="rgba(229,198,135,0.45)" fontSize="13" letterSpacing="4" fontWeight="700">
                ATLANTIC
              </text>
              <text x="115" y="204" fill="rgba(229,198,135,0.3)" fontSize="11" letterSpacing="2">
                CORSAIR ROUTES
              </text>

              {/* Route Connections Between Nodes */}
              {SAGA_MAP_NODES.map((node, i) => {
                if (i === 0) return null;
                const prev = SAGA_MAP_NODES[i - 1];
                const active = conqueredNodeIds.includes(prev.id);
                return (
                  <line
                    key={`route-${node.id}`}
                    x1={prev.mapX}
                    y1={prev.mapY}
                    x2={node.mapX}
                    y2={node.mapY}
                    stroke={active ? '#e5c687' : 'rgba(229,198,135,0.24)'}
                    strokeWidth={active ? 2.4 : 1.4}
                    strokeDasharray={active ? undefined : '5 5'}
                  />
                );
              })}

              {/* Interactive Map Nodes */}
              {SAGA_MAP_NODES.map((node) => {
                const unlocked = isNodeUnlocked(node);
                const conquered = conqueredNodeIds.includes(node.id);
                const isSelected = selectedNode.id === node.id;
                const isCorsair = node.timeline === 'corsair-1630';

                return (
                  <g
                    key={node.id}
                    style={{ cursor: unlocked ? 'pointer' : 'not-allowed' }}
                    onClick={() => setSelectedNode(node)}
                  >
                    {isSelected && (
                      <circle
                        cx={node.mapX}
                        cy={node.mapY}
                        r={24}
                        fill="none"
                        stroke="#e5c687"
                        strokeWidth={1.6}
                        strokeDasharray="4 3"
                      />
                    )}
                    <polygon
                      points={`${node.mapX},${node.mapY - 14} ${node.mapX + 14},${node.mapY} ${node.mapX},${node.mapY + 14} ${node.mapX - 14},${node.mapY}`}
                      fill={
                        conquered
                          ? '#19634c'
                          : unlocked
                          ? isCorsair
                            ? '#b54529'
                            : '#c5933a'
                          : '#334659'
                      }
                      stroke="#faf5eb"
                      strokeWidth={1.8}
                    />
                    <text
                      x={node.mapX}
                      y={node.mapY - 20}
                      textAnchor="middle"
                      fill="#faf5eb"
                      fontSize="12"
                      fontWeight="700"
                    >
                      {node.city}
                    </text>
                    <text
                      x={node.mapX}
                      y={node.mapY + 29}
                      textAnchor="middle"
                      fill="#e5c687"
                      fontSize="10"
                    >
                      {node.era}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Node Briefing + Potions + Achievements */}
          <div className="panel-card">
            <h2 className="panel-section-title">
              <span>{selectedNode.title}</span>
              <span className="arabic-hint">{selectedNode.arabicTitle}</span>
            </h2>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span className="pattern-city">
                {selectedNode.timeline === 'corsair-1630' ? '🏴‍☠️ 1630s Salé Corsair' : '⚡ 2026 Architect'}
              </span>
              <span className="pattern-city">{selectedNode.era}</span>
            </div>

            <div className="stat-box">
              <div className="stat-box-label">Rival Guardian</div>
              <div className="stat-box-val" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{selectedNode.enemy.name}</span>
                <span style={{ color: 'var(--terracotta)' }}>{selectedNode.enemy.maxHp} HP</span>
              </div>
            </div>

            {rewardPotion && (
              <div className="stat-box">
                <div className="stat-box-label">Secret Potion Unlock</div>
                <div className="stat-box-val" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    className="glaze-chip"
                    style={{ backgroundColor: rewardPotion.hex, width: 16, height: 16 }}
                  />
                  <span>{rewardPotion.name}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                    ({rewardPotion.formula})
                  </span>
                </div>
              </div>
            )}

            <button
              className="btn-primary"
              disabled={!isNodeUnlocked(selectedNode)}
              onClick={() => startNodeEncounter(selectedNode)}
            >
              {isNodeUnlocked(selectedNode) ? (
                <>
                  <Swords size={15} />
                  {conqueredNodeIds.includes(selectedNode.id)
                    ? 'Replay Encounter'
                    : 'Crack Code & Enter'}
                </>
              ) : (
                <>
                  <Lock size={15} />
                  Conquer Previous Node First
                </>
              )}
            </button>

            <h3 className="panel-section-title" style={{ marginTop: 6 }}>
              <span>Achievements</span>
              <span className="arabic-hint">الإنجازات</span>
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {ACHIEVEMENTS.map((a) => {
                const done = unlockedAchievementIds.includes(a.id);
                return (
                  <div
                    key={a.id}
                    className="color-export-row"
                    style={{ opacity: done ? 1 : 0.55 }}
                  >
                    <div className="color-export-left">
                      <Award size={14} color={done ? '#19634c' : '#655748'} />
                      <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700 }}>{a.title}</div>
                        <div style={{ fontSize: '0.67rem', color: 'var(--ink-muted)' }}>
                          {a.conditionLabel}
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: done ? 'var(--emerald)' : 'var(--brass-dark)' }}>
                      {done ? '✓' : `◈ ${a.rewardDirhams}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 1: CRACK THE PATTERN CODE + LEARNING CARD */}
      {stage === 'crack-code' && (
        <div className="panel-card" style={{ maxWidth: 860, margin: '0 auto', width: '100%' }}>
          <h2 className="panel-section-title">
            <span>Step 1 · Crack the Geometric Code ({selectedNode.city})</span>
            <span className="arabic-hint">{selectedNode.arabicTitle}</span>
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 18, alignItems: 'center' }}>
            <svg
              viewBox={`0 0 ${nodeMosaic.innerWidthMm} ${nodeMosaic.innerHeightMm}`}
              style={{ width: '100%', border: '2px solid var(--brass)', background: '#1c242d' }}
            >
              {nodeMosaic.tiles.map((t) => (
                <path
                  key={t.id}
                  d={polygonToSvgPath(t.polygon)}
                  fill={glazeHex.get(t.defaultGlazeId) ?? '#1B4D7E'}
                  stroke="#e5c687"
                  strokeWidth={0.5}
                />
              ))}
            </svg>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <strong style={{ fontSize: '1rem', color: 'var(--indigo)' }}>
                {selectedNode.codeQuestion}
              </strong>

              {selectedNode.codeOptions.map((opt, idx) => (
                <button
                  key={opt}
                  className={`guess-choice-btn ${
                    codeSolved && idx === selectedNode.correctOptionIdx ? 'correct' : ''
                  }`}
                  onClick={() => handleAnswerCode(idx)}
                  disabled={codeSolved}
                >
                  {opt}
                </button>
              ))}

              {codeError && (
                <div style={{ color: 'var(--terracotta)', fontSize: '0.8rem', fontWeight: 700 }}>
                  Lattice mismatch — inspect the symmetry and try again.
                </div>
              )}

              {codeSolved && (
                <div className="victory-banner" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink)', lineHeight: 1.5 }}>
                    <strong>Code Decoded:</strong> {selectedNode.learningFact}
                  </div>
                  <button className="btn-arch-gold" onClick={() => setStage('battle')}>
                    <Swords size={14} />
                    Confront {selectedNode.enemy.name} →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 2: BEAT THE ENEMY USING PATTERNS & SECRET MINERAL POTIONS */}
      {stage === 'battle' && (
        <div className="panel-card" style={{ maxWidth: 820, margin: '0 auto', width: '100%' }}>
          <h2 className="panel-section-title">
            <span>Step 2 · Confront {selectedNode.enemy.name}</span>
            <span className="arabic-hint">{selectedNode.enemy.arabicName}</span>
          </h2>

          <div className="stats-grid">
            <div className="stat-box">
              <div className="stat-box-label">Your Lattice Integrity</div>
              <div className="stat-box-val" style={{ color: 'var(--emerald)' }}>
                <Shield size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                {playerHp} / 100 HP
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-box-label">{selectedNode.enemy.title}</div>
              <div className="stat-box-val" style={{ color: 'var(--terracotta)' }}>
                <Swords size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                {enemyHp} / {selectedNode.enemy.maxHp} HP
              </div>
            </div>
          </div>

          <div className="hud-feedback" style={{ background: 'var(--indigo)', color: '#faf5eb' }}>
            {battleLog}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn-arch-primary" onClick={handleGeometricStrike}>
              <Swords size={14} />
              Geometric Pattern Strike (26–35 DMG)
            </button>

            {activePotions.map((pot) => (
              <button
                key={pot.id}
                className="btn-arch-gold"
                onClick={() => handleUsePotion(pot.id)}
              >
                <FlaskConical size={14} />
                {pot.name} ({pot.effectLabel})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STAGE 3: VICTORY + SECRET POTION DISCOVERY */}
      {stage === 'victory' && (
        <div className="panel-card" style={{ maxWidth: 740, margin: '0 auto', width: '100%' }}>
          <div className="victory-banner">
            <div>
              <strong style={{ color: 'var(--emerald)', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={18} />
                {selectedNode.title} Liberated!
              </strong>
              <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                Earned <strong>◈ +{selectedNode.rewardDirhams} Dirhams</strong> ·{' '}
                <strong>+{selectedNode.rewardXp} XP</strong>
                {rewardPotion && (
                  <>
                    {' '}
                    · Unlocked Secret Potion: <strong>{rewardPotion.name}</strong> ({rewardPotion.formula})
                  </>
                )}
              </div>
            </div>
            <button className="btn-arch-primary" onClick={() => setStage('map')}>
              <Sparkles size={14} />
              Continue on Map →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
