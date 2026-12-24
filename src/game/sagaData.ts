import { PatternId } from '../geometry/types';

export type TimelineRole = 'architect-2026' | 'corsair-1630';

export interface SecretPotion {
  id: string;
  name: string;
  arabicName: string;
  formula: string;
  hex: string;
  damage: number;
  heal: number;
  effectLabel: string;
  unlockNodeId: string;
}

export interface SagaEnemy {
  name: string;
  arabicName: string;
  title: string;
  maxHp: number;
  weaknessPotionId: string;
  taunt: string;
}

export interface SagaMapNode {
  id: string;
  title: string;
  arabicTitle: string;
  city: string;
  era: string;
  timeline: TimelineRole;
  /** Position on the stylized SVG Map of Morocco (0..1000 x 0..560) */
  mapX: number;
  mapY: number;
  patternId: PatternId;
  codeQuestion: string;
  codeOptions: string[];
  correctOptionIdx: number;
  learningFact: string;
  enemy: SagaEnemy;
  rewardPotionId: string;
  rewardDirhams: number;
  rewardXp: number;
  requiresNodeId?: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  arabicTitle: string;
  conditionLabel: string;
  rewardDirhams: number;
}

export const SECRET_POTIONS: SecretPotion[] = [
  {
    id: 'lime-spolia-flux',
    name: 'Roman Lime Flux',
    arabicName: 'ملاط الجير الروماني',
    formula: 'CaCO₃ + SiO₂',
    hex: '#E6D9C0',
    damage: 32,
    heal: 20,
    effectLabel: '32 DMG · +20 HP',
    unlockNodeId: 'node-volubilis',
  },
  {
    id: 'cobalt-elixir',
    name: 'Fez Cobalt Elixir',
    arabicName: 'إكسير الكوبالت الفاسي',
    formula: 'CoO + Quartz',
    hex: '#1B4D7E',
    damage: 48,
    heal: 0,
    effectLabel: '48 DMG · Armor Break',
    unlockNodeId: 'node-fez-kiln',
  },
  {
    id: 'verdigris-tincture',
    name: 'Salé Verdigris Tincture',
    arabicName: 'صبغة الزنجار السلاوي',
    formula: 'CuO + Sea Salt',
    hex: '#1C6B53',
    damage: 55,
    heal: 15,
    effectLabel: '55 DMG · +15 HP',
    unlockNodeId: 'node-sale-corsair',
  },
  {
    id: 'saffron-antimony',
    name: 'Saffron Antimony Luster',
    arabicName: 'بريق الزعفران والأنتيمون',
    formula: 'Sb₂O₃ + Fe₂O₃',
    hex: '#D4AF37',
    damage: 68,
    heal: 10,
    effectLabel: '68 DMG · 2× Crit',
    unlockNodeId: 'node-marrakesh-riad',
  },
  {
    id: 'atlantic-titanium-seal',
    name: 'Atlantic Lattice Catalyst',
    arabicName: 'محفز الشبكة الأطلسي',
    formula: 'TiO₂ + SnO₂ + CoO',
    hex: '#258990',
    damage: 90,
    heal: 35,
    effectLabel: '90 DMG · Golden Key',
    unlockNodeId: 'node-hassan-ii',
  },
];

export const SAGA_MAP_NODES: SagaMapNode[] = [
  {
    id: 'node-volubilis',
    title: 'Volubilis Spolia Quarry',
    arabicTitle: 'مقلع وليلي الروماني',
    city: 'Volubilis',
    era: '3rd c. CE',
    timeline: 'architect-2026',
    mapX: 540,
    mapY: 195,
    patternId: 'sefrioui-octagon',
    codeQuestion: 'How do regular octagons tile a floor without gaps?',
    codeOptions: [
      'Rotated 45° squares fill the 90° corner voids',
      'Equilateral triangles bridge every edge',
      'Pentagons overlap along the perimeter',
    ],
    correctOptionIdx: 0,
    learningFact:
      'Roman opus tessellatum grids evolved into Moroccan Sefrioui tiling: each regular octagon has 135° interior angles; two meet at 270°, leaving an exact 90° rotated square.',
    enemy: {
      name: 'Quarry Overseer',
      arabicName: 'حارس المقلع',
      title: 'Imperial Stone Warden',
      maxHp: 75,
      weaknessPotionId: 'lime-spolia-flux',
      taunt: 'No raw lime leaves Volubilis without paying the stone tax.',
    },
    rewardPotionId: 'lime-spolia-flux',
    rewardDirhams: 160,
    rewardXp: 140,
  },
  {
    id: 'node-fez-kiln',
    title: 'Early Fez Kiln Guild',
    arabicTitle: 'أفران فاس الأولى',
    city: 'Fez',
    era: '10th c. CE',
    timeline: 'architect-2026',
    mapX: 655,
    mapY: 180,
    patternId: 'khatam-salib',
    codeQuestion: 'What exact geometry forms the Fez 8-pointed Khatam star?',
    codeOptions: [
      'Two congruent squares rotated 45° on a shared center',
      'Three overlapping hexagons',
      'A single stretched pentagon',
    ],
    correctOptionIdx: 0,
    learningFact:
      'The Khatam (Rub el Hizb) is formed by two squares rotated 45°. Its exact complement on a square grid is the 16-vertex Salib cross—zero overlap, zero waste.',
    enemy: {
      name: 'Kiln Syndicate Enforcer',
      arabicName: 'محتسب الأفران',
      title: 'Cobalt Monopoly Guard',
      maxHp: 105,
      weaknessPotionId: 'lime-spolia-flux',
      taunt: 'Cobalt oxide belongs to the Guild Council—not outsiders.',
    },
    rewardPotionId: 'cobalt-elixir',
    rewardDirhams: 220,
    rewardXp: 200,
    requiresNodeId: 'node-volubilis',
  },
  {
    id: 'node-sale-corsair',
    title: 'Medersa Salé & Corsair Harbor',
    arabicTitle: 'المدرسة المرينية وميناء سلا',
    city: 'Salé · Bou Regreg',
    era: '1341 / 1630s',
    timeline: 'corsair-1630',
    mapX: 390,
    mapY: 175,
    patternId: 'tafriza-hex',
    codeQuestion: 'How did 1630s Salé Corsairs hide navigation bearings in zellige?',
    codeOptions: [
      'Encoding 8- and 16-point wind roses inside star-and-hex ratios',
      'Painting maps directly on wet plaster',
      'Using random clay cracks as compasses',
    ],
    correctOptionIdx: 0,
    learningFact:
      'In Marinid Salé (1341), zellige sits beneath carved Gebs stucco and cedar Muqarnas. 6-fold Soudassi stars and 8/16-fold rosettes mirror Mediterranean wind-rose geometry.',
    enemy: {
      name: 'Rival Corsair Quartermaster',
      arabicName: 'رئيس القراصنة المنافس',
      title: 'Bou Regreg Cipher Keeper',
      maxHp: 130,
      weaknessPotionId: 'cobalt-elixir',
      taunt: 'Crack the harbor star-chart if you want the Atlantic ledger.',
    },
    rewardPotionId: 'verdigris-tincture',
    rewardDirhams: 290,
    rewardXp: 260,
    requiresNodeId: 'node-fez-kiln',
  },
  {
    id: 'node-marrakesh-riad',
    title: 'Marrakesh Pigment Caravan',
    arabicTitle: 'قافلة أصباغ مراكش',
    city: 'Marrakesh',
    era: '18th c. CE',
    timeline: 'architect-2026',
    mapX: 365,
    mapY: 365,
    patternId: 'm-khammas-cairo',
    codeQuestion: 'Why does the M’khammas pentagon tile seamlessly unlike regular pentagons?',
    codeOptions: [
      'Its alternating 90° & 120° angles sum cleanly around vertices',
      'It leaves hollow triangular mortar gaps',
      'It stretches into circles during firing',
    ],
    correctOptionIdx: 0,
    learningFact:
      'Regular pentagons cannot tile a plane (108° does not divide 360°), but North African Cairo/M’khammas pentagons pair 90° and 120° vertices for 100% planar coverage.',
    enemy: {
      name: 'Caravan Toll Captain',
      arabicName: 'قائد قافلة المكس',
      title: 'Atlas Pass Collector',
      maxHp: 155,
      weaknessPotionId: 'verdigris-tincture',
      taunt: 'Taliouine saffron and antimony do not cross the Atlas for free.',
    },
    rewardPotionId: 'saffron-antimony',
    rewardDirhams: 360,
    rewardXp: 340,
    requiresNodeId: 'node-sale-corsair',
  },
  {
    id: 'node-hassan-ii',
    title: 'Hassan II ↔ 2026 Medina Glitch',
    arabicTitle: 'مسجد الحسن الثاني ↔ المدينة 2026',
    city: 'Casablanca · 2026',
    era: '1993 ↔ 2026',
    timeline: 'architect-2026',
    mapX: 315,
    mapY: 235,
    patternId: 'khatam-rosette',
    codeQuestion: 'What unites Hassan II Mosque’s 6,000 maâlems with 2026 NURBS CAD?',
    codeOptions: [
      'Exact dihedral symmetry mapped onto curved shells & arches',
      'Random hand-painted decorative motifs',
      'Flat-only rectangular brick stacking',
    ],
    correctOptionIdx: 0,
    learningFact:
      'Hassan II Mosque synthesizes 8-, 12-, 16-, and 32-fold stars across pillars, pointed arches, and curved ablution basins—the exact geometric foundation of our C++20 NURBS mapper.',
    enemy: {
      name: 'Lattice Glitch Sentinel',
      arabicName: 'حارس الشبكة الرقمية',
      title: 'Corrupted 2026 Solver Daemon',
      maxHp: 210,
      weaknessPotionId: 'saffron-antimony',
      taunt: 'MEMORY FRAGMENTATION AT 98%. GOLDEN FURMAH ACCESS DENIED.',
    },
    rewardPotionId: 'atlantic-titanium-seal',
    rewardDirhams: 600,
    rewardXp: 550,
    requiresNodeId: 'node-marrakesh-riad',
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach-spolia',
    title: 'Roman Spolia Breaker',
    arabicTitle: 'كاسر الحجر الروماني',
    conditionLabel: 'Conquer Volubilis Quarry',
    rewardDirhams: 80,
  },
  {
    id: 'ach-alchemist',
    title: 'Mineral Alchemist',
    arabicTitle: 'كيميائي الأصباغ',
    conditionLabel: 'Discover 3 Secret Potions',
    rewardDirhams: 150,
  },
  {
    id: 'ach-corsair',
    title: 'Bou Regreg Navigator',
    arabicTitle: 'ملاح أبي رقراق',
    conditionLabel: 'Decode Salé Corsair Harbor',
    rewardDirhams: 140,
  },
  {
    id: 'ach-golden-furmah',
    title: 'Keeper of the Golden Furmah',
    arabicTitle: 'حامل الفورمة الذهبية',
    conditionLabel: 'Defeat the 2026 Lattice Sentinel',
    rewardDirhams: 300,
  },
];
