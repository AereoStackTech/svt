'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  LogIn,
  LogOut,
  Medal,
  RefreshCw,
  ShieldCheck,
  Trophy,
  UserCheck,
} from 'lucide-react';
import {
  getExpLevel,
  getNextRankInfo,
  RANK_TIERS,
  type RankTier,
} from '@/lib/ranks';
import type { StudentProfile } from '@/lib/studentProfile';
import {
  isSupabaseConfigured,
  signInWithGoogleSupabase,
  signOutSupabase,
} from '@/lib/supabaseClient';

interface LeaderboardRow {
  id: string;
  position: number;
  displayName: string;
  cityAr: string;
  preferredLevel: 'tc' | '1bac' | '2bac';
  exp: number;
  rankPoints: number;
  wins: number;
  losses: number;
  completedLessons: number;
  authMode: 'guest' | 'local-registered' | 'google';
  rankTier: RankTier;
}

interface LeaderboardAndRankSectionProps {
  profile: StudentProfile;
  onUpdateProfileName: (name: string, cityAr: string) => void;
  onSignOutLocal: () => void;
}

const LEVEL_LABELS: Record<'tc' | '1bac' | '2bac', string> = {
  tc: 'الجذع المشترك',
  '1bac': 'الأولى باك',
  '2bac': 'الثانية باك',
};

export default function LeaderboardAndRankSection({
  profile,
  onUpdateProfileName,
  onSignOutLocal,
}: LeaderboardAndRankSectionProps) {
  const [entries, setEntries] = useState<LeaderboardRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState(
    profile.authMode === 'guest' ? '' : profile.displayName
  );
  const [cityInput, setCityInput] = useState('الدار البيضاء');
  const [savedFeedback, setSavedFeedback] = useState(false);

  const supabaseReady = isSupabaseConfigured();
  const rankInfo = getNextRankInfo(profile.rankPoints);
  const expInfo = getExpLevel(profile.exp);

  const fetchLeaderboard = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();
      if (Array.isArray(data?.entries)) {
        setEntries(data.entries as LeaderboardRow[]);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void fetchLeaderboard();
    }, 0);
    return () => window.clearTimeout(t);
  }, [fetchLeaderboard, profile.rankPoints, profile.exp, profile.displayName]);

  const handleGoogleLogin = async () => {
    setAuthNotice(null);
    const result = await signInWithGoogleSupabase();
    if (!result.ok && result.message) {
      setAuthNotice(result.message);
    }
  };

  const handleSignOut = async () => {
    await signOutSupabase();
    onSignOutLocal();
    setAuthNotice('تم تسجيل الخروج والعودة إلى وضع الزائر مع الحفاظ على تقدمك المحلي.');
  };

  const handleClaimProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) return;
    onUpdateProfileName(cleaned, cityInput.trim() || 'المغرب');
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 3000);
    window.setTimeout(() => {
      void fetchLeaderboard();
    }, 300);
  };

  return (
    <div className="space-y-6">
      {/* Auth & Sync Banner: Guest Mode -> Google OAuth / Leaderboard Sync */}
      <section className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white shadow-sm sm:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-2.5 lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-400">
              <Crown className="h-4 w-4" />
              <span>
                {profile.authMode === 'google'
                  ? 'حساب Google متصل ومزامن'
                  : profile.authMode === 'local-registered'
                    ? 'ملفك نشط في قائمة المتفوقين'
                    : 'وضع الزائر نشط (التقدم محفوظ محلياً)'}
              </span>
            </div>
            <h2 className="text-xl font-black sm:text-2xl">
              احفظ تقدمك وانضم إلى قائمة المتفوقين المغاربة
            </h2>
            <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
              يمكنك الدراسة والتحدي فوراً كزائر، وعندما تسجل بحساب Google عبر Supabase تُنقل تلقائياً جميع نقاط EXP، نقاط الرتبة، والدروس المختومة إلى حسابك السحابي.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {profile.authMode === 'google' ? (
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-extrabold text-slate-200 transition hover:bg-slate-700"
                >
                  <LogOut className="h-4 w-4" />
                  <span>تسجيل الخروج</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleGoogleLogin()}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-black text-slate-950 shadow-sm transition hover:bg-emerald-50"
                >
                  <LogIn className="h-4 w-4 text-emerald-600" />
                  <span>حفظ التقدم والانضمام لقائمة المتفوقين عبر Google</span>
                </button>
              )}

              <span className="text-[11px] font-semibold text-slate-400">
                {supabaseReady
                  ? 'Supabase Google OAuth جاهز للاتصال'
                  : 'مزامنة فورية للترتيب الوطني جاهزة الآن'}
              </span>
            </div>

            {authNotice && (
              <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 p-3 text-xs leading-relaxed text-amber-100">
                {authNotice}
              </div>
            )}
          </div>

          {/* Instant Profile Name Registration for Leaderboard */}
          <form
            onSubmit={handleClaimProfile}
            className="space-y-3 rounded-2xl border border-slate-700 bg-slate-800/80 p-4 lg:col-span-5"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
              <UserCheck className="h-4 w-4" />
              <span>تخصيص اسمك في قائمة المتفوقين</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="اسمك الكامل أو اللقب..."
                maxLength={36}
                className="rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-xs font-bold text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
              />
              <input
                type="text"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                placeholder="المدينة (مثال: الرباط)"
                maxLength={24}
                className="rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-xs font-bold text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-black text-slate-950 transition hover:bg-emerald-400"
            >
              {savedFeedback ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>تم حفظ اسمك ومزامنته في الترتيب!</span>
                </>
              ) : (
                <span>حفظ الاسم ومزامنة نقاطي في قائمة المتفوقين</span>
              )}
            </button>
          </form>
        </div>
      </section>

      {/* 6-Tier Rank System Roadmap (0 - 250+ pts) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-black text-slate-900">
              <Award className="h-5 w-5 text-emerald-600" />
              <span>نظام الرتب العلمية الست (0 — +250 نقطة رتبة)</span>
            </h3>
            <p className="text-xs text-slate-500">
              رتبتك الحالية:{' '}
              <strong className="text-slate-900">{rankInfo.currentRank.nameAr}</strong> · رصيدك:{' '}
              <strong className="tabular-nums text-emerald-700">{profile.rankPoints} نقطة</strong> · مستوى الخبرة:{' '}
              <strong className="tabular-nums text-amber-700">Lv.{expInfo.level} ({profile.exp} EXP)</strong>
            </p>
          </div>
          {rankInfo.nextRank && (
            <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 tabular-nums">
              باقي {rankInfo.pointsNeeded} نقطة للوصول إلى &laquo;{rankInfo.nextRank.nameAr}&raquo;
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RANK_TIERS.map((tier) => {
            const isCurrent = tier.id === rankInfo.currentRank.id;
            const isUnlocked = profile.rankPoints >= tier.minPoints;
            return (
              <div
                key={tier.id}
                className={`rounded-xl border p-4 transition ${
                  isCurrent
                    ? 'border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500/30'
                    : isUnlocked
                      ? 'border-slate-200 bg-white'
                      : 'border-slate-200 bg-slate-50/70 opacity-75'
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-500 tabular-nums">
                    الرتبة {tier.tier} · {tier.minPoints}–{tier.maxPoints ?? '250+'} نقطة
                  </span>
                  {isCurrent && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-black text-white">
                      <ShieldCheck className="h-3 w-3" />
                      رتبتك الحالية
                    </span>
                  )}
                </div>
                <p className="text-base font-black text-slate-900">{tier.nameAr}</p>
                <p className="text-[11px] font-bold text-slate-500" dir="ltr">
                  {tier.nameEn}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{tier.descriptionAr}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Global Leaderboard Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">
                قائمة المتفوقين (الترتيب العام)
              </h3>
              <p className="text-xs text-slate-500">
                أعلى التلاميذ نقاطاً في الدروس المختومة وساحة التحدي ثنائية الأبعاد
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void fetchLeaderboard()}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>تحديث الترتيب</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-right text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-extrabold text-slate-500">
                <th className="py-3 pr-2">#</th>
                <th className="py-3">التلميذ</th>
                <th className="py-3">الرتبة العلمية</th>
                <th className="py-3 text-center">نقاط الرتبة</th>
                <th className="py-3 text-center">EXP</th>
                <th className="py-3 text-center">انتصارات الساحة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((row) => {
                const isMe = row.id === profile.id;
                return (
                  <tr
                    key={row.id}
                    className={
                      isMe
                        ? 'bg-emerald-50/80 font-extrabold text-emerald-950'
                        : 'hover:bg-slate-50/70'
                    }
                  >
                    <td className="py-3.5 pr-2 font-black tabular-nums">
                      {row.position <= 3 ? (
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                          <Medal className="h-4 w-4" />
                        </span>
                      ) : (
                        row.position
                      )}
                    </td>
                    <td className="py-3.5">
                      <div className="flex flex-col">
                        <span className="font-extrabold text-slate-900">
                          {row.displayName} {isMe ? '(أنت)' : ''}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500">
                          {LEVEL_LABELS[row.preferredLevel]} · {row.cityAr}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-extrabold ${row.rankTier.badgeClass}`}
                      >
                        {row.rankTier.nameAr}
                      </span>
                    </td>
                    <td className="py-3.5 text-center font-black tabular-nums text-emerald-700">
                      {row.rankPoints}
                    </td>
                    <td className="py-3.5 text-center font-bold tabular-nums text-slate-700">
                      {row.exp}
                    </td>
                    <td className="py-3.5 text-center font-bold tabular-nums text-amber-700">
                      {row.wins}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
