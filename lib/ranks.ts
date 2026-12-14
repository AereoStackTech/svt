export interface RankTier {
  tier: number;
  id: string;
  nameAr: string;
  nameEn: string;
  minPoints: number;
  maxPoints: number | null;
  accentHex: string;
  badgeClass: string;
  descriptionAr: string;
}

export const RANK_TIERS: RankTier[] = [
  {
    tier: 1,
    id: 'beginner',
    nameAr: 'مبتدئ',
    nameEn: 'Beginner',
    minPoints: 0,
    maxPoints: 25,
    accentHex: '#64748B',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    descriptionAr: 'بداية رحلتك العلمية نحو التفوق في SVT والفيزياء.',
  },
  {
    tier: 2,
    id: 'diligent',
    nameAr: 'مجتهد',
    nameEn: 'Diligent',
    minPoints: 26,
    maxPoints: 50,
    accentHex: '#0D9488',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-300',
    descriptionAr: 'مواظبة ممتازة على مراجعة الدروس والتمارين التطبيقية.',
  },
  {
    tier: 3,
    id: 'researcher',
    nameAr: 'متعاون / باحث',
    nameEn: 'Researcher',
    minPoints: 51,
    maxPoints: 75,
    accentHex: '#059669',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    descriptionAr: 'إتقان متقدم للمصطلحات الفرنسية BIOF والتحليل العلمي.',
  },
  {
    tier: 4,
    id: 'smart',
    nameAr: 'ذكي',
    nameEn: 'Smart',
    minPoints: 76,
    maxPoints: 100,
    accentHex: '#0284C7',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-300',
    descriptionAr: 'سرعة بديهة ودقة عالية في حل التمارين والاختبارات.',
  },
  {
    tier: 5,
    id: 'scholar',
    nameAr: 'عبقري / قارئ',
    nameEn: 'Scholar',
    minPoints: 101,
    maxPoints: 150,
    accentHex: '#D97706',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
    descriptionAr: 'مستوى استثنائي جاهز لتحدي الامتحانات الجهوية والوطنية.',
  },
  {
    tier: 6,
    id: 'legend',
    nameAr: 'Nerd / أسطورة العلوم',
    nameEn: 'Science Legend',
    minPoints: 151,
    maxPoints: null,
    accentHex: '#B45309',
    badgeClass: 'bg-slate-900 text-amber-300 border-amber-500',
    descriptionAr: 'القمة العلمية — تسلط كامل على منهاج SVT و PC بالمغرب.',
  },
];

export const REWARDS = {
  LESSON_QUIZ_PASS_EXP: 120,
  LESSON_QUIZ_PASS_RANK: 15,
  EXERCISE_SOLVED_EXP: 20,
  EXERCISE_SOLVED_RANK: 3,
  ARENA_WIN_EXP: 100,
  ARENA_WIN_RANK: 18,
  ARENA_LOSS_EXP: 30,
  ARENA_LOSS_RANK: 4,
  ARENA_DRAW_EXP: 55,
  ARENA_DRAW_RANK: 8,
} as const;

export function getRankForPoints(points: number): RankTier {
  const safePts = Math.max(0, Math.floor(points));
  for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
    if (safePts >= RANK_TIERS[i].minPoints) {
      return RANK_TIERS[i];
    }
  }
  return RANK_TIERS[0];
}

export function getNextRankInfo(points: number): {
  currentRank: RankTier;
  nextRank: RankTier | null;
  progressPct: number;
  pointsNeeded: number;
} {
  const safePts = Math.max(0, Math.floor(points));
  const currentRank = getRankForPoints(safePts);
  const currentIndex = RANK_TIERS.findIndex((r) => r.id === currentRank.id);
  const nextRank = currentIndex < RANK_TIERS.length - 1 ? RANK_TIERS[currentIndex + 1] : null;

  if (!nextRank) {
    const cap = Math.max(250, safePts);
    const pct = Math.min(100, Math.round(((safePts - 151) / Math.max(1, cap - 151)) * 100));
    return {
      currentRank,
      nextRank: null,
      progressPct: safePts >= 250 ? 100 : Math.max(15, pct),
      pointsNeeded: 0,
    };
  }

  const span = nextRank.minPoints - currentRank.minPoints;
  const gained = safePts - currentRank.minPoints;
  const progressPct = Math.min(100, Math.max(0, Math.round((gained / Math.max(1, span)) * 100)));

  return {
    currentRank,
    nextRank,
    progressPct,
    pointsNeeded: Math.max(0, nextRank.minPoints - safePts),
  };
}

export function getExpLevel(exp: number): {
  level: number;
  currentLevelExp: number;
  nextLevelExp: number;
  pct: number;
} {
  const safeExp = Math.max(0, Math.floor(exp));
  const perLevel = 250;
  const level = Math.floor(safeExp / perLevel) + 1;
  const currentLevelExp = safeExp % perLevel;
  return {
    level,
    currentLevelExp,
    nextLevelExp: perLevel,
    pct: Math.round((currentLevelExp / perLevel) * 100),
  };
}
