import { MoroccanGlaze, PatternId } from '../geometry/types';

export interface ArchitecturalCommission {
  id: string;
  title: string;
  arabicTitle: string;
  city: string;
  architecturalElement: string;
  era: string;
  description: string;
  imageUrl: string;
  patternId: PatternId;
  cols: number;
  rows: number;
  difficulty: 'Apprentice' | 'Journeyman' | 'Maâlem' | 'Royal Master';
  rewardDirhams: number;
  rewardXp: number;
  unlockCost?: number;
}

export interface StoreGlazeItem {
  id: string;
  kind: 'glaze';
  price: number;
  glaze: MoroccanGlaze;
  rarity: 'Artisan' | 'Royal' | 'Imperial';
  lore: string;
}

export interface StoreFrameItem {
  id: string;
  kind: 'frame';
  name: string;
  arabicName: string;
  price: number;
  trayHex: string;
  accentHex: string;
  rarity: 'Artisan' | 'Royal' | 'Imperial';
  lore: string;
}

export interface StoreToolItem {
  id: 'menqach-chisel' | 'architect-compass' | 'royal-seal';
  kind: 'tool';
  name: string;
  arabicName: string;
  price: number;
  description: string;
  badge: string;
}

export const ARCHITECTURAL_COMMISSIONS: ArchitecturalCommission[] = [
  {
    id: 'fez-courtyard-fountain',
    title: 'Nejjarine Wall Fountain',
    arabicTitle: 'سقاية النجارين - فاس',
    city: 'Fez',
    architecturalElement: 'Courtyard Water Fountain',
    era: '18th Century',
    description:
      'Restore the iconic 8-pointed Khatam & Salib water basin behind the carved cedar canopy of Fez.',
    imageUrl: '/assets/fez-fountain.jpg',
    patternId: 'khatam-salib',
    cols: 2,
    rows: 2,
    difficulty: 'Apprentice',
    rewardDirhams: 180,
    rewardXp: 150,
  },
  {
    id: 'meknes-riad-patio',
    title: 'Dar Al-Meknes Riad Patio',
    arabicTitle: 'رياض مكناس العتيق',
    city: 'Meknes',
    architecturalElement: 'Central Riad Courtyard Floor',
    era: '17th Century',
    description:
      'Lay the bold Sefrioui octagons and emerald diamonds around the central marble fountain.',
    imageUrl: '/assets/riad-courtyard.jpg',
    patternId: 'sefrioui-octagon',
    cols: 3,
    rows: 3,
    difficulty: 'Apprentice',
    rewardDirhams: 240,
    rewardXp: 220,
  },
  {
    id: 'chefchaouen-kasbah-alcove',
    title: 'Chefchaouen Kasbah Alcove',
    arabicTitle: 'قوس قصبة شفشاون',
    city: 'Chefchaouen',
    architecturalElement: 'Horseshoe Arch Dado Panel',
    era: '15th Century',
    description:
      'Weave 6-pointed Soudassi stars and turquoise hexagons inside the sunlit Rif mountain alcove.',
    imageUrl: '/assets/fez-fountain.jpg',
    patternId: 'tafriza-hex',
    cols: 3,
    rows: 3,
    difficulty: 'Journeyman',
    rewardDirhams: 320,
    rewardXp: 300,
  },
  {
    id: 'marrakesh-riad-colonnade',
    title: 'Marrakesh Riad Colonnade',
    arabicTitle: 'رواق رياض مراكش',
    city: 'Marrakesh',
    architecturalElement: 'Woven Ribbon Wainscoting',
    era: '19th Century',
    description:
      'Interlock terracotta and saffron M’khammas pentagonal ribbons along the sunlit palace walkway.',
    imageUrl: '/assets/riad-courtyard.jpg',
    patternId: 'm-khammas-cairo',
    cols: 2,
    rows: 2,
    difficulty: 'Maâlem',
    rewardDirhams: 420,
    rewardXp: 380,
  },
  {
    id: 'medersa-marinia-sale',
    title: 'Medersa Marinid of Salé',
    arabicTitle: 'المدرسة المرينية بسلا (أبو الحسن)',
    city: 'Salé',
    architecturalElement: 'Marinid Courtyard & Muqarnas Arcade',
    era: '1341 CE · Marinid',
    description:
      'Restore Sultan Abu al-Hasan’s jewel-box courtyard in Salé: emerald-and-cobalt zellige wainscots beneath carved Kufic stucco and cedar muqarnas.',
    imageUrl: '/assets/medersa-sale.jpg',
    patternId: 'khatam-salib',
    cols: 3,
    rows: 3,
    difficulty: 'Journeyman',
    rewardDirhams: 360,
    rewardXp: 320,
  },
  {
    id: 'hassan-ii-mosque-casablanca',
    title: 'Hassan II Mosque — Atlantic Hall',
    arabicTitle: 'مسجد الحسن الثاني — الدار البيضاء',
    city: 'Casablanca',
    architecturalElement: 'Imperial Prayer Hall & Ablution Pillars',
    era: '1993 · Modern-Traditional Benchmark',
    description:
      'Master the 6,000-maâlem benchmark: Atlantic cobalt, turquoise, and emerald radiating rosettes synthesized with carved gebs stucco and cedar zouak.',
    imageUrl: '/assets/hassan-ii-mosque.jpg',
    patternId: 'khatam-rosette',
    cols: 3,
    rows: 3,
    difficulty: 'Royal Master',
    rewardDirhams: 780,
    rewardXp: 650,
  },
  {
    id: 'bahia-royal-archway',
    title: 'Bahia Palace Royal Arch',
    arabicTitle: 'قوس قصر الباهية الملكي',
    city: 'Marrakesh & Fez',
    architecturalElement: 'Grand Throne Room Portal',
    era: 'Imperial Masterwork',
    description:
      'Assemble the triple-family Royal Khatam Rosette with radiating Bettana petals and saffron jewels.',
    imageUrl: '/assets/bahia-palace.jpg',
    patternId: 'khatam-rosette',
    cols: 3,
    rows: 3,
    difficulty: 'Royal Master',
    rewardDirhams: 650,
    rewardXp: 550,
  },
];

export const STORE_GLAZES: StoreGlazeItem[] = [
  {
    id: 'glaze-royal-gold',
    kind: 'glaze',
    price: 220,
    rarity: 'Imperial',
    lore: 'Burnished 24k brass-gold luster glaze reserved for palace mihrabs and royal portals.',
    glaze: {
      id: 'royal-gold-leaf',
      name: 'Royal Gold Leaf',
      arabicName: 'ذهب سلطاني',
      origin: 'Fez Royal Kiln',
      hex: '#D4AF37',
      roughness: 0.16,
      metalness: 0.65,
    },
  },
  {
    id: 'glaze-atlas-lapis',
    kind: 'glaze',
    price: 160,
    rarity: 'Royal',
    lore: 'Ultra-deep cobalt-lapis mineral oxide fired at high heat for luminous midnight brilliance.',
    glaze: {
      id: 'atlas-lapis',
      name: 'Atlas Lapis',
      arabicName: 'لازورد الأطلس',
      origin: 'High Atlas',
      hex: '#16346E',
      roughness: 0.18,
      metalness: 0.18,
    },
  },
  {
    id: 'glaze-sahara-copper',
    kind: 'glaze',
    price: 180,
    rarity: 'Royal',
    lore: 'Oxidized copper verdigris inspired by ancient bronze courtyard doors in Meknes.',
    glaze: {
      id: 'sahara-patina',
      name: 'Bronze Patina',
      arabicName: 'زنجار نحاسي',
      origin: 'Meknes',
      hex: '#3E8E7E',
      roughness: 0.28,
      metalness: 0.35,
    },
  },
  {
    id: 'glaze-imperial-crimson',
    kind: 'glaze',
    price: 150,
    rarity: 'Artisan',
    lore: 'Rich pomegranate-ruby iron glaze used in Marrakesh palace reception halls.',
    glaze: {
      id: 'imperial-crimson',
      name: 'Pomegranate Ruby',
      arabicName: 'ياقوت رماني',
      origin: 'Marrakesh',
      hex: '#9E2A2B',
      roughness: 0.22,
      metalness: 0.12,
    },
  },
  {
    id: 'glaze-zellige-pearl',
    kind: 'glaze',
    price: 140,
    rarity: 'Artisan',
    lore: 'Iridescent tin-opacified nacre glaze that reflects courtyard sunlight like silk PLA.',
    glaze: {
      id: 'zellige-pearl',
      name: 'Nacre Pearl',
      arabicName: 'لؤلؤ الصدف',
      origin: 'Tetouan',
      hex: '#EAE4DA',
      roughness: 0.14,
      metalness: 0.25,
    },
  },
];

export const STORE_FRAMES: StoreFrameItem[] = [
  {
    id: 'frame-tadelakt-ivory',
    kind: 'frame',
    name: 'Tadelakt Ivory Mortar',
    arabicName: 'ملاط تدلاكت',
    price: 0,
    trayHex: '#EDE4D3',
    accentHex: '#c5933a',
    rarity: 'Artisan',
    lore: 'Classic warm lime plaster mortar tray—included with your starter atelier.',
  },
  {
    id: 'frame-atlas-onyx',
    kind: 'frame',
    name: 'Atlas Onyx Slate',
    arabicName: 'رخام أسود أطلسي',
    price: 0,
    trayHex: '#232A32',
    accentHex: '#e5c687',
    rarity: 'Artisan',
    lore: 'High-contrast matte black PLA backing tray that makes cobalt & gold tiles glow.',
  },
  {
    id: 'frame-carved-cedar',
    kind: 'frame',
    name: 'Middle Atlas Cedar',
    arabicName: 'خشب الأرز المنقوش',
    price: 180,
    trayHex: '#6E4730',
    accentHex: '#d4af37',
    rarity: 'Royal',
    lore: 'Warm wood-filled PLA frame tone inspired by Fez carved cedarwood ceilings.',
  },
  {
    id: 'frame-marrakesh-sandstone',
    kind: 'frame',
    name: 'Marrakesh Sandstone',
    arabicName: 'حجر رملي مراكشي',
    price: 150,
    trayHex: '#C28A68',
    accentHex: '#f5ede0',
    rarity: 'Artisan',
    lore: 'Sun-baked ochre sandstone mortar bed for earthen terracotta compositions.',
  },
  {
    id: 'frame-fez-brass',
    kind: 'frame',
    name: 'Burnished Palace Brass',
    arabicName: 'نحاس القصر المصقول',
    price: 280,
    trayHex: '#9E7630',
    accentHex: '#fff3d1',
    rarity: 'Imperial',
    lore: 'Metallic silk-gold PLA mortar lattice inspired by royal inlaid metalwork.',
  },
];

export const STORE_TOOLS: StoreToolItem[] = [
  {
    id: 'menqach-chisel',
    kind: 'tool',
    name: 'Brass Menqach Chisel',
    arabicName: 'منقاش نحاسي',
    price: 75,
    badge: 'Auto-Snap ×3',
    description: 'Instantly cuts & snaps 3 unplaced furmah tiles into the current monument with full combo points.',
  },
  {
    id: 'architect-compass',
    kind: 'tool',
    name: "Architect's Compass",
    arabicName: 'بركار المعلم',
    price: 60,
    badge: 'Blueprint Reveal',
    description: 'Illuminates the full master color blueprint for 10 seconds even in Master Blind Mode.',
  },
  {
    id: 'royal-seal',
    kind: 'tool',
    name: 'Royal Dirham Seal',
    arabicName: 'ختم الدرهم الملكي',
    price: 110,
    badge: '2× Dirhams',
    description: 'Doubles the Dirham bounty awarded upon completing your active architectural commission.',
  },
];

export interface PlayerProgress {
  dirhams: number;
  xp: number;
  completedCommissionIds: string[];
  ownedGlazeIds: string[];
  ownedFrameIds: string[];
  tools: Record<StoreToolItem['id'], number>;
  stlExportsCount: number;
  conqueredNodeIds: string[];
  unlockedPotionIds: string[];
  unlockedAchievementIds: string[];
}

export const INITIAL_PROGRESS: PlayerProgress = {
  dirhams: 200,
  xp: 0,
  completedCommissionIds: [],
  ownedGlazeIds: [],
  ownedFrameIds: ['frame-tadelakt-ivory', 'frame-atlas-onyx'],
  tools: {
    'menqach-chisel': 2,
    'architect-compass': 2,
    'royal-seal': 1,
  },
  stlExportsCount: 0,
  conqueredNodeIds: [],
  unlockedPotionIds: [],
  unlockedAchievementIds: [],
};

const STORAGE_KEY = 'zellije-lab-game-progress-v1';

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...INITIAL_PROGRESS,
      ...parsed,
      tools: {
        ...INITIAL_PROGRESS.tools,
        ...(parsed.tools ?? {}),
      },
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function getMaalemLevel(xp: number): {
  level: number;
  title: string;
  arabic: string;
  nextXp: number;
} {
  if (xp >= 1500) return { level: 5, title: 'Grand Royal Maâlem', arabic: 'المعلم السلطاني الأعظم', nextXp: 2500 };
  if (xp >= 900) return { level: 4, title: 'Palace Architect', arabic: 'مهندس القصور', nextXp: 1500 };
  if (xp >= 450) return { level: 3, title: 'Master Maâlem', arabic: 'معلم الزليج', nextXp: 900 };
  if (xp >= 180) return { level: 2, title: 'Journeyman Artisan', arabic: 'صانع متمرس', nextXp: 450 };
  return { level: 1, title: 'Atelier Apprentice', arabic: 'متعلم الدار', nextXp: 180 };
}
