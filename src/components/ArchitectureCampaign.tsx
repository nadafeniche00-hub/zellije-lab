import React from 'react';
import { CheckCircle2, Compass, Hammer, Sparkles } from 'lucide-react';
import {
  ARCHITECTURAL_COMMISSIONS,
  ArchitecturalCommission,
  PlayerProgress,
} from '../game/gameData';

interface ArchitectureCampaignProps {
  progress: PlayerProgress;
  activeCommissionId: string;
  onStartCommission: (commission: ArchitecturalCommission) => void;
}

export const ArchitectureCampaign: React.FC<ArchitectureCampaignProps> = ({
  progress,
  activeCommissionId,
  onStartCommission,
}) => {
  const completedCount = progress.completedCommissionIds.length;
  const totalCount = ARCHITECTURAL_COMMISSIONS.length;

  return (
    <div className="campaign-shell">
      <div className="arch-banner">
        <div className="arch-banner-text">
          <div className="arch-eyebrow">ROYAL ARCHITECTURAL COMMISSIONS · المشاريع المعمارية</div>
          <h2 className="arch-banner-title">Restore Morocco&apos;s Iconic Monuments</h2>
          <p className="arch-banner-sub">
            Select a historic courtyard, wall fountain, or palace archway. Restore its traditional
            zellige mosaic to earn <strong>Dirhams (◈)</strong>, unlock rare mineral glazes in the
            Souk, and export the restored commission as a glue-free <strong>Bambu P1S</strong> PLA
            mosaic.
          </p>
        </div>
        <div className="arch-progress-medallion">
          <div className="medallion-num">
            {completedCount}/{totalCount}
          </div>
          <div className="medallion-label">Monuments Restored</div>
        </div>
      </div>

      <div className="monument-grid">
        {ARCHITECTURAL_COMMISSIONS.map((c) => {
          const isRestored = progress.completedCommissionIds.includes(c.id);
          const isActive = activeCommissionId === c.id;

          return (
            <article
              key={c.id}
              className={`monument-card ${isRestored ? 'restored' : ''} ${isActive ? 'active' : ''}`}
            >
              <div className="monument-arch-window">
                <img src={c.imageUrl} alt={c.title} className="monument-img" />
                <div className="monument-arch-overlay" />
                <div className="monument-city-tag">
                  <span>{c.city}</span>
                  <span>·</span>
                  <span>{c.era}</span>
                </div>
                {isRestored && (
                  <div className="monument-restored-seal">
                    <CheckCircle2 size={14} />
                    <span>RESTORED</span>
                  </div>
                )}
              </div>

              <div className="monument-body">
                <div className="monument-header-row">
                  <div>
                    <h3 className="monument-title">{c.title}</h3>
                    <div className="monument-arabic font-arabic">{c.arabicTitle}</div>
                  </div>
                  <span className={`diff-tag diff-${c.difficulty.toLowerCase().replace(/\s+/g, '-')}`}>
                    {c.difficulty}
                  </span>
                </div>

                <div className="monument-element">
                  <Compass size={13} />
                  <span>{c.architecturalElement}</span>
                  <span>·</span>
                  <span>
                    {c.cols}×{c.rows} Grid
                  </span>
                </div>

                <p className="monument-desc">{c.description}</p>

                <div className="monument-footer">
                  <div className="bounty-strip">
                    <span className="bounty-coin">◈ +{c.rewardDirhams}</span>
                    <span className="bounty-xp">+{c.rewardXp} XP</span>
                  </div>
                  <button
                    className="btn-arch-primary"
                    onClick={() => onStartCommission(c)}
                  >
                    {isRestored ? <Sparkles size={14} /> : <Hammer size={14} />}
                    <span>{isRestored ? 'Replay Restoration' : 'Restore Monument'}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
