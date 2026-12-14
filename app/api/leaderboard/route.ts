import { NextRequest, NextResponse } from 'next/server';
import { getRankForPoints } from '@/lib/ranks';
import type { LevelId } from '@/src/data/svtCurriculum';

export interface LeaderboardEntry {
  id: string;
  displayName: string;
  cityAr: string;
  preferredLevel: LevelId;
  exp: number;
  rankPoints: number;
  wins: number;
  losses: number;
  completedLessons: number;
  authMode: 'guest' | 'local-registered' | 'google';
  updatedAt: number;
}

declare global {
  var __marocScienceLeaderboard: Map<string, LeaderboardEntry> | undefined;
}

const INITIAL_MOROCCAN_LEADERS: LeaderboardEntry[] = [
  {
    id: 'seed-salma-casa',
    displayName: 'سلمى بنعلي',
    cityAr: 'الدار البيضاء',
    preferredLevel: '2bac',
    exp: 1480,
    rankPoints: 184,
    wins: 14,
    losses: 3,
    completedLessons: 11,
    authMode: 'google',
    updatedAt: Date.now() - 3600_000,
  },
  {
    id: 'seed-youssef-rabat',
    displayName: 'يوسف الإدريسي',
    cityAr: 'الرباط',
    preferredLevel: '2bac',
    exp: 1190,
    rankPoints: 142,
    wins: 11,
    losses: 4,
    completedLessons: 9,
    authMode: 'google',
    updatedAt: Date.now() - 7200_000,
  },
  {
    id: 'seed-amina-marrakech',
    displayName: 'أمينة التازي',
    cityAr: 'مراكش',
    preferredLevel: '1bac',
    exp: 920,
    rankPoints: 96,
    wins: 8,
    losses: 2,
    completedLessons: 7,
    authMode: 'google',
    updatedAt: Date.now() - 9600_000,
  },
  {
    id: 'seed-mehdi-fes',
    displayName: 'مهدي العلوي',
    cityAr: 'فاس',
    preferredLevel: '2bac',
    exp: 760,
    rankPoints: 72,
    wins: 6,
    losses: 3,
    completedLessons: 6,
    authMode: 'google',
    updatedAt: Date.now() - 12000_000,
  },
  {
    id: 'seed-khadija-tanger',
    displayName: 'خديجة الزروالي',
    cityAr: 'طنجة',
    preferredLevel: '1bac',
    exp: 540,
    rankPoints: 48,
    wins: 4,
    losses: 2,
    completedLessons: 4,
    authMode: 'google',
    updatedAt: Date.now() - 15000_000,
  },
  {
    id: 'seed-omar-agadir',
    displayName: 'عمر أيت بنحمو',
    cityAr: 'أكادير',
    preferredLevel: 'tc',
    exp: 360,
    rankPoints: 31,
    wins: 3,
    losses: 1,
    completedLessons: 3,
    authMode: 'google',
    updatedAt: Date.now() - 18000_000,
  },
];

function getStore(): Map<string, LeaderboardEntry> {
  if (!globalThis.__marocScienceLeaderboard) {
    globalThis.__marocScienceLeaderboard = new Map<string, LeaderboardEntry>();
    for (const entry of INITIAL_MOROCCAN_LEADERS) {
      globalThis.__marocScienceLeaderboard.set(entry.id, entry);
    }
  }
  return globalThis.__marocScienceLeaderboard;
}

function getSortedEntries() {
  const store = getStore();
  return Array.from(store.values())
    .sort((a, b) => {
      if (b.rankPoints !== a.rankPoints) return b.rankPoints - a.rankPoints;
      if (b.exp !== a.exp) return b.exp - a.exp;
      return b.wins - a.wins;
    })
    .slice(0, 50)
    .map((entry, idx) => ({
      ...entry,
      position: idx + 1,
      rankTier: getRankForPoints(entry.rankPoints),
    }));
}

export async function GET() {
  return NextResponse.json({
    entries: getSortedEntries(),
    totalPlayers: getStore().size,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = typeof body?.id === 'string' ? body.id.trim().slice(0, 80) : '';
    const displayName =
      typeof body?.displayName === 'string' ? body.displayName.trim().slice(0, 40) : '';

    if (!id || !displayName) {
      return NextResponse.json({ error: 'المعرف والاسم مطلوبان.' }, { status: 400 });
    }

    const preferredLevel: LevelId =
      body?.preferredLevel === 'tc' || body?.preferredLevel === '1bac' || body?.preferredLevel === '2bac'
        ? body.preferredLevel
        : '1bac';

    const exp = Math.max(0, Math.min(100000, Math.floor(Number(body?.exp) || 0)));
    const rankPoints = Math.max(0, Math.min(10000, Math.floor(Number(body?.rankPoints) || 0)));
    const wins = Math.max(0, Math.min(5000, Math.floor(Number(body?.wins) || 0)));
    const losses = Math.max(0, Math.min(5000, Math.floor(Number(body?.losses) || 0)));
    const completedLessons = Math.max(0, Math.min(500, Math.floor(Number(body?.completedLessons) || 0)));
    const cityAr =
      typeof body?.cityAr === 'string' && body.cityAr.trim()
        ? body.cityAr.trim().slice(0, 28)
        : 'المغرب';
    const authMode =
      body?.authMode === 'google'
        ? 'google'
        : body?.authMode === 'local-registered'
          ? 'local-registered'
          : 'guest';

    const store = getStore();
    store.set(id, {
      id,
      displayName,
      cityAr,
      preferredLevel,
      exp,
      rankPoints,
      wins,
      losses,
      completedLessons,
      authMode,
      updatedAt: Date.now(),
    });

    const entries = getSortedEntries();
    const myEntry = entries.find((e) => e.id === id);

    return NextResponse.json({
      ok: true,
      position: myEntry?.position ?? null,
      entries,
    });
  } catch {
    return NextResponse.json({ error: 'تعذر تحديث قائمة المتفوقين.' }, { status: 500 });
  }
}
