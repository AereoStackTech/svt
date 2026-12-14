'use client';

import React from 'react';
import Image from 'next/image';
import {
  Award,
  BookOpen,
  Flame,
  LogIn,
  Swords,
  Trophy,
} from 'lucide-react';
import heroArtwork from '@/src/assets/images/hero_moroccan_geology_1796335868556.jpg';
import { getExpLevel, getNextRankInfo } from '@/lib/ranks';
import type { StudentProfile } from '@/lib/studentProfile';

interface HeroSectionProps {
  profile: StudentProfile;
  totalLessons: number;
  onJumpToLessons: () => void;
  onOpenArena: () => void;
  onOpenLeaderboard: () => void;
}

export default function HeroSection({
  profile,
  totalLessons,
  onJumpToLessons,
  onOpenArena,
  onOpenLeaderboard,
}: HeroSectionProps) {
  const rankInfo = getNextRankInfo(profile.rankPoints);
  const expInfo = getExpLevel(profile.exp);
  const completedCount = profile.completedLessonIds.length;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 text-white shadow-md">
      {/* Background generated editorial science artwork */}
      <div className="absolute inset-0">
        <Image
          src={heroArtwork}
          alt="منصة العلوم المغربية SVT والفيزياء والكيمياء"
          fill
          priority
          referrerPolicy="no-referrer"
          className="object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-slate-950/95 via-slate-900/85 to-emerald-950/80" />
      </div>

      <div className="relative grid grid-cols-1 gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:items-center lg:p-10">
        {/* Main Editorial Headline & CTAs */}
        <div className="space-y-4 lg:col-span-7">
          <p className="text-xs font-extrabold tracking-wide text-emerald-300">
            منصة العلوم التفاعلية للمنهاج المغربي — الجذع المشترك · الأولى باك · الثانية باك (BIOF)
          </p>

          <h1 className="font-display text-2xl leading-tight font-black text-white sm:text-4xl lg:text-[42px]">
            أتقِن <span className="text-emerald-400">SVT</span> و
            <span className="text-amber-400">الفيزياء والكيمياء</span> بالمجسمات ثلاثية الأبعاد وتحديات 2D
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
            شرح مبسط بالعربية مع المصطلحات الفرنسية BIOF، مجسمات 3D تفاعلية، فيديوهات مغربية مكتشفة تلقائياً، اختبار تأكيد ختم الدرس (10 أسئلة)، وساحة تحدي أونلاين لرفع رتبتك العلمية.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onJumpToLessons}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-black text-slate-950 shadow-sm transition hover:bg-emerald-400"
            >
              <BookOpen className="h-4 w-4" />
              <span>ابدأ مراجعة الدروس</span>
            </button>

            <button
              type="button"
              onClick={onOpenArena}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 shadow-sm transition hover:bg-amber-300"
            >
              <Swords className="h-4 w-4" />
              <span>ادخل ساحة التحدي 2D</span>
            </button>

            {profile.authMode === 'guest' && (
              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-xs font-extrabold text-white transition hover:bg-white/20 sm:text-sm"
              >
                <LogIn className="h-4 w-4 text-emerald-300" />
                <span>احفظ تقدمك عبر Google</span>
              </button>
            )}
          </div>
        </div>

        {/* Gamified Student Rank & EXP Status Card */}
        <div className="rounded-2xl border border-white/15 bg-slate-950/75 p-5 backdrop-blur-sm lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
            <div>
              <p className="text-[11px] font-bold text-slate-400">مرحباً يا بطل العلوم</p>
              <p className="text-base font-black text-white">{profile.displayName}</p>
            </div>
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400/15 px-3 py-1.5 text-xs font-extrabold text-amber-300 transition hover:bg-amber-400/25"
            >
              <Award className="h-4 w-4" />
              <span>{rankInfo.currentRank.nameAr}</span>
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {/* Rank Points Progress */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-300">تقدم الرتبة العلمية</span>
                <span className="tabular-nums text-emerald-300">
                  {profile.rankPoints} نقطة{' '}
                  {rankInfo.nextRank ? `/ ${rankInfo.nextRank.minPoints}` : '(أعلى رتبة)'}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                  style={{ width: `${Math.max(6, rankInfo.progressPct)}%` }}
                />
              </div>
              {rankInfo.nextRank && (
                <p className="text-[11px] text-slate-400">
                  باقي <span className="font-extrabold tabular-nums text-white">{rankInfo.pointsNeeded}</span> نقطة لرتبة{' '}
                  <span className="font-bold text-amber-300">{rankInfo.nextRank.nameAr}</span>
                </p>
              )}
            </div>

            {/* Compact KPI Strip */}
            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="rounded-xl bg-white/5 p-2.5">
                <p className="text-[11px] font-bold text-slate-400">المستوى</p>
                <p className="mt-0.5 text-sm font-black tabular-nums text-amber-300">
                  Lv.{expInfo.level}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <p className="text-[11px] font-bold text-slate-400">دروس مختومة</p>
                <p className="mt-0.5 text-sm font-black tabular-nums text-emerald-300">
                  {completedCount}/{totalLessons}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <p className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-400">
                  <Flame className="h-3 w-3 text-amber-400" />
                  <span>السلسلة</span>
                </p>
                <p className="mt-0.5 text-sm font-black tabular-nums text-white">
                  {profile.streakDays} يوم
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-extrabold text-slate-200 transition hover:bg-white/10"
            >
              <Trophy className="h-3.5 w-3.5 text-amber-400" />
              <span>استكشف الرتب الست وقائمة المتفوقين</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
