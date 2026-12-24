import React, { useMemo, useState } from 'react';
import { CheckCircle2, Coins, Sparkles, XCircle } from 'lucide-react';
import { DEFAULT_PRINT_SETTINGS, MOROCCAN_GLAZES, PatternId } from '../geometry/types';
import { generateMosaic, PATTERNS } from '../geometry/patterns';
import { polygonToSvgPath } from '../geometry/polygonOps';

interface GuessPatternGameProps {
  onReward: (dirhams: number, xp: number, isCorrect: boolean) => void;
}

const glazeHex = new Map(MOROCCAN_GLAZES.map((g) => [g.id, g.hex]));

export const GuessPatternGame: React.FC<GuessPatternGameProps> = ({ onReward }) => {
  const [round, setRound] = useState(0);
  const [streak, setStreak] = useState(0);
  const [pickedId, setPickedId] = useState<PatternId | null>(null);
  const [zoomStage, setZoomStage] = useState<number>(0); // 0 = tight macro zoom, 1 = medium, 2 = full reveal

  const targetPattern = PATTERNS[round % PATTERNS.length];

  const mysteryMosaic = useMemo(() => {
    return generateMosaic(targetPattern.id, {
      ...DEFAULT_PRINT_SETTINGS,
      cols: 3,
      rows: 3,
      cellSizeMm: 42,
    });
  }, [targetPattern.id]);

  // Zoomed crop viewBox so the player identifies the tessellation from pure geometric symmetry!
  const w = mysteryMosaic.innerWidthMm;
  const h = mysteryMosaic.innerHeightMm;
  const zoomFactor = pickedId ? 1.0 : zoomStage === 0 ? 0.44 : zoomStage === 1 ? 0.68 : 1.0;
  const vw = w * zoomFactor;
  const vh = h * zoomFactor;
  const vx = (w - vw) * 0.5;
  const vy = (h - vh) * 0.5;

  const isCorrect = pickedId === targetPattern.id;

  const handleGuess = (id: PatternId) => {
    if (pickedId) return;
    setPickedId(id);
    if (id === targetPattern.id) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      const bonus = (zoomStage === 0 ? 80 : zoomStage === 1 ? 55 : 35) + nextStreak * 15;
      onReward(bonus, 40, true);
    } else {
      setStreak(0);
      onReward(0, 0, false);
    }
  };

  const handleNext = () => {
    setRound((r) => r + 1);
    setPickedId(null);
    setZoomStage(0);
  };

  return (
    <div className="guess-arena">
      <div className="guess-top-bar">
        <div className="hud-stats">
          <div className="hud-stat">
            <span className="hud-stat-label">ROUND</span>
            <span className="hud-stat-val">#{round + 1}</span>
          </div>
          <div className="hud-stat">
            <span className="hud-stat-label">STREAK</span>
            <span className="hud-stat-val">×{streak}</span>
          </div>
          <div className="hud-stat">
            <span className="hud-stat-label">REWARD</span>
            <span className="hud-stat-val" style={{ color: '#e5c687' }}>
              ◈ +{zoomStage === 0 ? 80 : zoomStage === 1 ? 55 : 35}
            </span>
          </div>
        </div>
        {!pickedId && zoomStage < 2 && (
          <button className="tool-btn" onClick={() => setZoomStage((z) => Math.min(2, z + 1))}>
            Zoom Out (-25 ◈)
          </button>
        )}
      </div>

      {/* Mystery Geometric Window */}
      <div className="guess-stage">
        <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className="guess-svg" preserveAspectRatio="xMidYMid slice">
          <rect x={0} y={0} width={w} height={h} fill="#232A32" />
          {mysteryMosaic.tiles.map((t) => (
            <path
              key={t.id}
              d={polygonToSvgPath(t.polygon)}
              fill={pickedId ? glazeHex.get(t.defaultGlazeId) ?? '#1B4D7E' : '#1B4D7E'}
              fillOpacity={pickedId ? 1 : t.role === 'star' || t.role === 'octagon' ? 0.92 : 0.28}
              stroke="#e5c687"
              strokeWidth={0.45}
            />
          ))}
        </svg>

        {pickedId && (
          <div className={`guess-result-overlay ${isCorrect ? 'ok' : 'bad'}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
              {isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              <span>
                {targetPattern.name} · {targetPattern.city}
              </span>
              <span className="font-arabic" style={{ color: '#e5c687', fontSize: '1.15rem' }}>
                {targetPattern.arabicName}
              </span>
            </div>
            <button className="btn-arch-gold" onClick={handleNext}>
              <Sparkles size={14} />
              Next
            </button>
          </div>
        )}
      </div>

      {/* Choice Grid — Crisp Visual Cards */}
      <div className="guess-choices">
        {PATTERNS.map((p) => {
          const chosen = pickedId === p.id;
          const correctChoice = pickedId && p.id === targetPattern.id;
          return (
            <button
              key={p.id}
              className={`guess-choice-btn ${correctChoice ? 'correct' : ''} ${
                chosen && !isCorrect ? 'wrong' : ''
              }`}
              disabled={pickedId !== null}
              onClick={() => handleGuess(p.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{p.name}</strong>
                <span className="pattern-city">{p.city}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                <span>{p.symmetry}</span>
                <span className="font-arabic" style={{ color: 'var(--brass-dark)', fontSize: '0.95rem' }}>
                  {p.arabicName}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
        <Coins size={13} color="#c5933a" />
        <span>Identify the symmetry faster for higher Dirham payouts</span>
      </div>
    </div>
  );
};
