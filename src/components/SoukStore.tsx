import React, { useState } from 'react';
import { Check, Coins, Layers, Palette, ShoppingBag, Wrench } from 'lucide-react';
import {
  PlayerProgress,
  STORE_FRAMES,
  STORE_GLAZES,
  STORE_TOOLS,
  StoreFrameItem,
  StoreGlazeItem,
  StoreToolItem,
} from '../game/gameData';

interface SoukStoreProps {
  progress: PlayerProgress;
  activeTrayHex: string;
  onBuyGlaze: (item: StoreGlazeItem) => void;
  onBuyFrame: (item: StoreFrameItem) => void;
  onEquipFrame: (item: StoreFrameItem) => void;
  onBuyTool: (item: StoreToolItem) => void;
}

type StoreTab = 'glazes' | 'frames' | 'tools';

export const SoukStore: React.FC<SoukStoreProps> = ({
  progress,
  activeTrayHex,
  onBuyGlaze,
  onBuyFrame,
  onEquipFrame,
  onBuyTool,
}) => {
  const [tab, setTab] = useState<StoreTab>('glazes');

  return (
    <div className="souk-shell">
      <div className="souk-hero">
        <img src="/assets/artisan-souk.jpg" alt="Fez Artisan Zellige Souk" className="souk-hero-img" />
        <div className="souk-hero-scrim" />
        <div className="souk-hero-content">
          <div>
            <div className="arch-eyebrow" style={{ color: '#e5c687' }}>
              SOUK AL-MAÂLEM · سوق المعلم
            </div>
            <h2 className="souk-hero-title">Fez Royal Artisan Marketplace</h2>
            <p className="souk-hero-sub">
              Trade your earned Dirhams for rare kiln-fired mineral glazes, architectural backing
              tray materials, and master brass tools.
            </p>
          </div>
          <div className="souk-treasury-box">
            <span className="treasury-label">ATELIER TREASURY</span>
            <span className="treasury-val">
              <Coins size={18} color="#e5c687" />
              ◈ {progress.dirhams}
            </span>
          </div>
        </div>
      </div>

      <div className="souk-tabs">
        <button
          className={`souk-tab ${tab === 'glazes' ? 'active' : ''}`}
          onClick={() => setTab('glazes')}
        >
          <Palette size={15} />
          Rare Mineral Glazes ({progress.ownedGlazeIds.length}/{STORE_GLAZES.length})
        </button>
        <button
          className={`souk-tab ${tab === 'frames' ? 'active' : ''}`}
          onClick={() => setTab('frames')}
        >
          <Layers size={15} />
          Architectural Tray Frames ({progress.ownedFrameIds.length}/{STORE_FRAMES.length})
        </button>
        <button
          className={`souk-tab ${tab === 'tools' ? 'active' : ''}`}
          onClick={() => setTab('tools')}
        >
          <Wrench size={15} />
          Maâlem Tools &amp; Boosts
        </button>
      </div>

      {tab === 'glazes' && (
        <div className="souk-grid">
          {STORE_GLAZES.map((item) => {
            const owned = progress.ownedGlazeIds.includes(item.glaze.id);
            const canAfford = progress.dirhams >= item.price;

            return (
              <div key={item.id} className={`souk-card ${owned ? 'owned' : ''}`}>
                <div className="souk-card-top">
                  <div
                    className="souk-glaze-diamond"
                    style={{ backgroundColor: item.glaze.hex }}
                  />
                  <div>
                    <span className={`rarity-tag rarity-${item.rarity.toLowerCase()}`}>
                      {item.rarity}
                    </span>
                    <h3 className="souk-item-title">{item.glaze.name}</h3>
                    <div className="font-arabic souk-item-arabic">{item.glaze.arabicName}</div>
                  </div>
                </div>
                <p className="souk-item-lore">{item.lore}</p>
                <div className="souk-card-footer">
                  <span className="souk-origin">{item.glaze.origin}</span>
                  {owned ? (
                    <span className="owned-stamp">
                      <Check size={14} /> Unlocked in Palette
                    </span>
                  ) : (
                    <button
                      className="btn-arch-gold"
                      disabled={!canAfford}
                      onClick={() => onBuyGlaze(item)}
                    >
                      <ShoppingBag size={14} />
                      Buy · ◈ {item.price}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'frames' && (
        <div className="souk-grid">
          {STORE_FRAMES.map((item) => {
            const owned = progress.ownedFrameIds.includes(item.id);
            const equipped = activeTrayHex === item.trayHex;
            const canAfford = progress.dirhams >= item.price;

            return (
              <div key={item.id} className={`souk-card ${owned ? 'owned' : ''}`}>
                <div className="souk-card-top">
                  <div
                    className="souk-frame-preview"
                    style={{
                      backgroundColor: item.trayHex,
                      borderColor: item.accentHex,
                    }}
                  >
                    <div
                      className="souk-frame-inner"
                      style={{ borderColor: item.accentHex }}
                    />
                  </div>
                  <div>
                    <span className={`rarity-tag rarity-${item.rarity.toLowerCase()}`}>
                      {item.rarity}
                    </span>
                    <h3 className="souk-item-title">{item.name}</h3>
                    <div className="font-arabic souk-item-arabic">{item.arabicName}</div>
                  </div>
                </div>
                <p className="souk-item-lore">{item.lore}</p>
                <div className="souk-card-footer">
                  <span className="souk-origin">PLA Tray Finish</span>
                  {owned ? (
                    <button
                      className={equipped ? 'btn-arch-equipped' : 'btn-arch-primary'}
                      onClick={() => onEquipFrame(item)}
                    >
                      {equipped ? (
                        <>
                          <Check size={14} /> Equipped
                        </>
                      ) : (
                        'Equip Frame'
                      )}
                    </button>
                  ) : (
                    <button
                      className="btn-arch-gold"
                      disabled={!canAfford}
                      onClick={() => onBuyFrame(item)}
                    >
                      <ShoppingBag size={14} />
                      Buy · ◈ {item.price}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'tools' && (
        <div className="souk-grid">
          {STORE_TOOLS.map((item) => {
            const count = progress.tools[item.id] ?? 0;
            const canAfford = progress.dirhams >= item.price;

            return (
              <div key={item.id} className="souk-card">
                <div className="souk-card-top">
                  <div className="souk-tool-emblem">
                    <Wrench size={20} color="#e5c687" />
                  </div>
                  <div>
                    <span className="rarity-tag rarity-royal">{item.badge}</span>
                    <h3 className="souk-item-title">{item.name}</h3>
                    <div className="font-arabic souk-item-arabic">{item.arabicName}</div>
                  </div>
                </div>
                <p className="souk-item-lore">{item.description}</p>
                <div className="souk-card-footer">
                  <span className="souk-origin">In Satchel: <strong>×{count}</strong></span>
                  <button
                    className="btn-arch-gold"
                    disabled={!canAfford}
                    onClick={() => onBuyTool(item)}
                  >
                    <ShoppingBag size={14} />
                    Buy 1 · ◈ {item.price}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
