export type LangCode = 'en' | 'fr' | 'es' | 'ar';

export interface UiStrings {
  dir: 'ltr' | 'rtl';
  langLabel: string;
  brandSubtitle: string;
  navMonuments: string;
  navGame: string;
  navAtelier: string;
  navSouk: string;
  navCodex: string;
  campaignEyebrow: string;
  campaignTitle: string;
  campaignSub: string;
  monumentsRestored: string;
  restoreMonument: string;
  replayRestoration: string;
  restoredBadge: string;
  soukEyebrow: string;
  soukTitle: string;
  soukSub: string;
  atelierTreasury: string;
  tabGlazes: string;
  tabFrames: string;
  tabTools: string;
  buyLabel: string;
  unlockedLabel: string;
  equipFrame: string;
  equippedLabel: string;
  traditionalPatterns: string;
  mineralGlazes: string;
  symmetryBrush: string;
  singleTile: string;
  mirror4: string;
  radial8: string;
  tileFamily: string;
  harmonyBtn: string;
  classicBtn: string;
  view2d: string;
  view3d: string;
  printLabTitle: string;
  exportTray: string;
  exportAllTiles: string;
  exportTestPair: string;
  exportByColor: string;
}

export const TRANSLATIONS: Record<LangCode, UiStrings> = {
  en: {
    dir: 'ltr',
    langLabel: 'EN',
    brandSubtitle: 'Moroccan Architectural Restoration Game · Bambu P1S PLA Studio',
    navMonuments: 'Monuments',
    navGame: 'Maâlem Game',
    navAtelier: 'Atelier',
    navSouk: 'Souk Store',
    navCodex: 'Codex',
    campaignEyebrow: 'ROYAL ARCHITECTURAL COMMISSIONS · المشاريع المعمارية',
    campaignTitle: "Restore Morocco's Iconic Monuments",
    campaignSub:
      'Select a historic madrasa, courtyard fountain, or imperial mosque. Restore its traditional zellige mosaic to earn Dirhams (◈), unlock rare glazes in the Souk, and export glue-free Bambu P1S PLA plates.',
    monumentsRestored: 'Monuments Restored',
    restoreMonument: 'Restore Monument',
    replayRestoration: 'Replay Restoration',
    restoredBadge: 'RESTORED',
    soukEyebrow: 'SOUK AL-MAÂLEM · سوق المعلم',
    soukTitle: 'Fez Royal Artisan Marketplace',
    soukSub:
      'Trade earned Dirhams for rare kiln-fired mineral glazes, architectural backing tray frames, and master brass tools.',
    atelierTreasury: 'ATELIER TREASURY',
    tabGlazes: 'Rare Mineral Glazes',
    tabFrames: 'Architectural Tray Frames',
    tabTools: 'Maâlem Tools & Boosts',
    buyLabel: 'Buy',
    unlockedLabel: 'Unlocked in Palette',
    equipFrame: 'Equip Frame',
    equippedLabel: 'Equipped',
    traditionalPatterns: 'Traditional Patterns',
    mineralGlazes: 'Mineral Glazes',
    symmetryBrush: 'Symmetry Brush',
    singleTile: 'Single Tile',
    mirror4: '4-Fold Mirror',
    radial8: '8-Fold Radial',
    tileFamily: 'Tile Family',
    harmonyBtn: 'Harmony',
    classicBtn: 'Classic',
    view2d: '2D Mosaic',
    view3d: '3D Snap-Fit',
    printLabTitle: 'PLA Print Lab · Bambu P1S',
    exportTray: 'Export Backing Tray / Mortar Frame (.stl)',
    exportAllTiles: 'Export All Snap-Lock Tiles Plate (.stl)',
    exportTestPair: 'Export 10-Min P1S Snap-Fit Test Pair (.stl)',
    exportByColor: 'Export Tiles by Glaze Color',
  },
  fr: {
    dir: 'ltr',
    langLabel: 'FR',
    brandSubtitle: "Jeu d'Architecture Marocaine · Studio Zellige PLA Bambu P1S",
    navMonuments: 'Monuments',
    navGame: 'Défi Maâlem',
    navAtelier: 'Atelier',
    navSouk: 'Souk',
    navCodex: 'Codex',
    campaignEyebrow: 'COMMANDES ARCHITECTURALES ROYALES · المشاريع المعمارية',
    campaignTitle: 'Restaurez les Monuments Emblématiques du Maroc',
    campaignSub:
      'Choisissez une médersa mérinide, une fontaine de Fès ou la Mosquée Hassan II. Restaurez son zellige traditionnel pour gagner des Dirhams (◈) et exporter des pièces PLA sans colle pour Bambu P1S.',
    monumentsRestored: 'Monuments Restaurés',
    restoreMonument: 'Restaurer le Monument',
    replayRestoration: 'Rejouer la Restauration',
    restoredBadge: 'RESTAURÉ',
    soukEyebrow: 'SOUK AL-MAÂLEM · سوق المعلم',
    soukTitle: 'Marché Royal des Artisans de Fès',
    soukSub:
      "Échangez vos Dirhams contre des émaux minéraux rares, des cadres architecturaux et des outils de maître maâlem.",
    atelierTreasury: "TRÉSOR DE L'ATELIER",
    tabGlazes: 'Émaux Minéraux Rares',
    tabFrames: 'Cadres Architecturaux',
    tabTools: 'Outils du Maâlem',
    buyLabel: 'Acheter',
    unlockedLabel: 'Débloqué',
    equipFrame: 'Équiper le Cadre',
    equippedLabel: 'Équipé',
    traditionalPatterns: 'Motifs Traditionnels',
    mineralGlazes: 'Émaux Minéraux',
    symmetryBrush: 'Pinceau Symétrique',
    singleTile: 'Pièce Unique',
    mirror4: 'Miroir ×4',
    radial8: 'Radial ×8',
    tileFamily: 'Famille de Pièces',
    harmonyBtn: 'Harmonie',
    classicBtn: 'Classique',
    view2d: 'Mosaïque 2D',
    view3d: 'Assemblage 3D',
    printLabTitle: 'Labo PLA · Bambu P1S',
    exportTray: 'Exporter le Plateau Mortier (.stl)',
    exportAllTiles: 'Exporter Toutes les Pièces Clipsables (.stl)',
    exportTestPair: 'Exporter le Test Tolérance 10 min P1S (.stl)',
    exportByColor: 'Exporter par Couleur d’Émail',
  },
  es: {
    dir: 'ltr',
    langLabel: 'ES',
    brandSubtitle: 'Juego de Arquitectura Marroquí · Estudio Zellige PLA Bambu P1S',
    navMonuments: 'Monumentos',
    navGame: 'Reto Maâlem',
    navAtelier: 'Taller',
    navSouk: 'Zoco',
    navCodex: 'Códice',
    campaignEyebrow: 'ENCARGOS ARQUITECTÓNICOS REALES · المشاريع المعمارية',
    campaignTitle: 'Restaura los Monumentos Icónicos de Marruecos',
    campaignSub:
      'Elige una madrasa meriní, una fuente de Fez o la Mezquita Hassan II. Restaura su zellige geométrico para ganar Dirhams (◈) y exportar piezas PLA sin pegamento para Bambu P1S.',
    monumentsRestored: 'Monumentos Restaurados',
    restoreMonument: 'Restaurar Monumento',
    replayRestoration: 'Repetir Restauración',
    restoredBadge: 'RESTAURADO',
    soukEyebrow: 'ZOCO AL-MAÂLEM · سوق المعلم',
    soukTitle: 'Mercado Real de Artesanos de Fez',
    soukSub:
      'Canjea tus Dirhams por esmaltes minerales raros, marcos arquitectónicos y herramientas de maestro artesano.',
    atelierTreasury: 'TESORO DEL TALLER',
    tabGlazes: 'Esmaltes Minerales Raros',
    tabFrames: 'Marcos Arquitectónicos',
    tabTools: 'Herramientas de Maâlem',
    buyLabel: 'Comprar',
    unlockedLabel: 'Desbloqueado',
    equipFrame: 'Equipar Marco',
    equippedLabel: 'Equipado',
    traditionalPatterns: 'Patrones Tradicionales',
    mineralGlazes: 'Esmaltes Minerales',
    symmetryBrush: 'Pincel de Simetría',
    singleTile: 'Pieza Única',
    mirror4: 'Espejo ×4',
    radial8: 'Radial ×8',
    tileFamily: 'Familia de Piezas',
    harmonyBtn: 'Armonía',
    classicBtn: 'Clásico',
    view2d: 'Mosaico 2D',
    view3d: 'Encaje 3D',
    printLabTitle: 'Lab PLA · Bambu P1S',
    exportTray: 'Exportar Bandeja de Mortero (.stl)',
    exportAllTiles: 'Exportar Placa de Piezas sin Pegamento (.stl)',
    exportTestPair: 'Exportar Prueba de Tolerancia 10 min P1S (.stl)',
    exportByColor: 'Exportar Piezas por Color',
  },
  ar: {
    dir: 'rtl',
    langLabel: 'مغربي',
    brandSubtitle: 'لعبة العمارة المغربية وترميم الزليج · مختبر الطباعة ثلاثية الأبعاد Bambu P1S',
    navMonuments: 'المعالم',
    navGame: 'تحدي المعلم',
    navAtelier: 'دار الصنعة',
    navSouk: 'سوق المعلم',
    navCodex: 'المرجع',
    campaignEyebrow: 'المشاريع المعمارية الملكية · الخط المغربي الأصيل',
    campaignTitle: 'رمّم أعرق المعالم المعمارية المغربية',
    campaignSub:
      'اختر مدرسة مرينية أو سقاية فاسية أو مسجد الحسن الثاني. أعد تركيب الفورمات الهندسية لتكسب الدراهم (◈) وتصدر قوالب زليج متشابكة بدون غراء لطابعة Bambu P1S.',
    monumentsRestored: 'معالم مُرمّمة',
    restoreMonument: 'ابدأ الترميم',
    replayRestoration: 'إعادة الترميم',
    restoredBadge: 'مُرمّم',
    soukEyebrow: 'سوق المعلم الفاسي',
    soukTitle: 'السوق الملكي لصنّاع الزليج',
    soukSub:
      'استبدل دراهمك بأصباغ معدنية نادرة، إطارات معمارية من خشب الأرز والنحاس، وأدوات المعلم.',
    atelierTreasury: 'خزينة دار الصنعة',
    tabGlazes: 'أصباغ معدنية نادرة',
    tabFrames: 'إطارات معمارية',
    tabTools: 'أدوات المعلم',
    buyLabel: 'شراء',
    unlockedLabel: 'مُقتنى في اللوحة',
    equipFrame: 'تجهيز الإطار',
    equippedLabel: 'مُجهّز',
    traditionalPatterns: 'الأشكال الهندسية',
    mineralGlazes: 'ألوان الزليج',
    symmetryBrush: 'فرشاة التناظر',
    singleTile: 'فورمة واحدة',
    mirror4: 'تناظر رباعي',
    radial8: 'تناظر ثماني',
    tileFamily: 'نفس الصنف',
    harmonyBtn: 'تناغم',
    classicBtn: 'أصيل',
    view2d: 'مخطط ثنائي',
    view3d: 'تركيب ثلاثي',
    printLabTitle: 'مختبر الطباعة · Bambu P1S',
    exportTray: 'تصدير إطار الملاط المتشابك (.stl)',
    exportAllTiles: 'تصدير لوح الفورمات بدون غراء (.stl)',
    exportTestPair: 'تصدير اختبار التفاوت السريع P1S (.stl)',
    exportByColor: 'تصدير الفورمات حسب اللون',
  },
};
