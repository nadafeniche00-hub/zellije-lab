import React from 'react';
import { X, BookOpen, Printer } from 'lucide-react';

interface CodexModalProps {
  open: boolean;
  onClose: () => void;
}

const LEXICON = [
  {
    term: 'Maâlem',
    arabic: 'معلم',
    desc: 'Master Moroccan artisan who guides geometric proportion, color balance, and the precision fitting of every tile.',
  },
  {
    term: 'Furmah',
    arabic: 'فورمة',
    desc: 'Each individual hand-chiseled geometric tile piece. In Zellije Lab, every furmah is exported as a beveled, snap-lock PLA solid.',
  },
  {
    term: 'Khatam',
    arabic: 'خاتم',
    desc: 'The iconic 8-pointed Moroccan star ("seal" / Rub el Hizb) formed by two rotated squares—anchoring Fez & Alhambra courtyards.',
  },
  {
    term: 'Salib & Qandil',
    arabic: 'صليب / قنديل',
    desc: 'Interlocking Moroccan crosses and lantern pieces that weave seamlessly between Khatam stars with zero gap.',
  },
  {
    term: 'Soudassi',
    arabic: 'سداسي',
    desc: 'Six-pointed star & hexagonal geometry found across Chefchaouen and Andalusian fountains.',
  },
  {
    term: 'Tadelakt',
    arabic: 'تدلاكت',
    desc: 'Traditional waterproof Moroccan lime plaster whose warm ivory tone frames vibrant mineral glazes.',
  },
];

export const CodexModal: React.FC<CodexModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1.5px solid var(--border-warm)',
            paddingBottom: 12,
            marginBottom: 16,
          }}
        >
          <div>
            <h2 style={{ margin: 0, color: 'var(--indigo)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <BookOpen size={20} color="#c5933a" />
              Artisan Codex & Bambu P1S Print Guide
              <span className="font-arabic" style={{ color: 'var(--brass)', fontSize: '1.3rem' }}>
                دليل الزليج
              </span>
            </h2>
          </div>
          <button className="btn-secondary" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <h3 style={{ margin: '0 0 8px', fontSize: '0.95rem', color: 'var(--cobalt)' }}>
          Traditional Moroccan Zellige Vocabulary
        </h3>
        <div className="codex-grid">
          {LEXICON.map((item) => (
            <div key={item.term} className="codex-item">
              <h4>
                <span>{item.term}</span>
                <span className="font-arabic" style={{ color: 'var(--brass)', fontSize: '1.05rem' }}>
                  {item.arabic}
                </span>
              </h4>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>

        <h3
          style={{
            margin: '22px 0 8px',
            fontSize: '0.95rem',
            color: 'var(--cobalt)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          Hassan II Mosque (Casablanca) · Parsed Architectural Styles Benchmark
        </h3>
        <div className="codex-grid">
          <div className="codex-item">
            <h4>
              <span>Grand Prayer Hall Pillars</span>
              <span className="font-arabic" style={{ color: 'var(--brass-dark)' }}>أعمدة قاعة الصلاة</span>
            </h4>
            <p>
              8-, 12-, 16-, and 32-fold radiating <em>Khatam</em> &amp; <em>Sitta&apos;shari</em>{' '}
              stars in Atlantic Cobalt, Turquoise, Emerald, and Ivory.
            </p>
          </div>
          <div className="codex-item">
            <h4>
              <span>210 m Minaret Sebka</span>
              <span className="font-arabic" style={{ color: 'var(--brass-dark)' }}>صومعة الشبكة</span>
            </h4>
            <p>
              Interlacing diamond <em>Sebka</em> friezes framing recessed pointed horseshoe arches
              in emerald glazed zellige and carved sandstone.
            </p>
          </div>
          <div className="codex-item">
            <h4>
              <span>Ablution Lotus Fountains</span>
              <span className="font-arabic" style={{ color: 'var(--brass-dark)' }}>قاعة الوضوء</span>
            </h4>
            <p>
              Double-curved fluted marble basins wrapped in radial zellige — modeled in our C++20
              NURBS engine via Degree-2 surfaces of revolution &amp; scalloped meshes.
            </p>
          </div>
          <div className="codex-item">
            <h4>
              <span>Medersa Marinid Salé (1341)</span>
              <span className="font-arabic" style={{ color: 'var(--brass-dark)' }}>المدرسة المرينية بسلا</span>
            </h4>
            <p>
              Vertical Marinid stratification: glazed geometric zellige dadoes below, carved{' '}
              <em>Gebs</em> stucco with Maghribi/Kufic epigraphy in the middle, and cedar{' '}
              <em>Muqarnas</em> eaves above.
            </p>
          </div>
        </div>

        <h3
          style={{
            margin: '22px 0 8px',
            fontSize: '0.95rem',
            color: 'var(--emerald)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Printer size={17} />
          Bambu Lab P1S · Glue-Free Snap-Lock PLA Guide
        </h3>
        <div className="codex-item" style={{ background: '#fffdf8' }}>
          <p style={{ color: 'var(--ink)', lineHeight: 1.65 }}>
            <strong>1. Zero-Glue Mechanical Retention:</strong> Every tile includes a{' '}
            <strong>+0.08 mm mid-wall snap-lock ridge</strong> and a{' '}
            <strong>0.30 mm bottom elephant-foot chamfer</strong>. When thumb-pressed into the{' '}
            <strong>1.2 mm mortar ribs</strong> of the backing tray, the PLA walls flex elastically
            and click-lock without glue.
            <br />
            <strong>2. Recommended Bambu Studio Settings (P1S · 0.4 mm Nozzle):</strong> Textured
            PEI plate · <code>0.20mm Standard</code> (or <code>0.16mm Optimal</code>) ·{' '}
            <strong>3 Wall Loops</strong> · 15% Gyroid infill · <strong>Concentric</strong> top
            surface pattern · <strong>No Supports, No Brim</strong>.
            <br />
            <strong>3. 10-Minute Calibration First:</strong> Click{' '}
            <em>Export 10-Min P1S Snap-Fit Test Pair</em> in the Print Lab to verify snap tension on
            your specific PLA spool before printing the full mosaic.
            <br />
            <strong>4. Zero AMS Waste:</strong> Export each glaze color as its own plate{' '}
            (<code>.stl</code>) and print one color per plate, then snap them into the Ivory or Onyx
            backing tray like a real Moroccan <em>maâlem</em>!
          </p>
        </div>
      </div>
    </div>
  );
};
