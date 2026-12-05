'use client';

import React from 'react';
import { Award, CheckCircle2, Lock, TrendingUp } from 'lucide-react';
import { LEVELS_META, type Lesson, type LevelId } from '@/src/data/svtCurriculum';
import type { MasteryBadge } from '@/lib/svtStorage';

interface ProgressBadgesSectionProps {
  lessons: Lesson[];
  completedLessonIds: string[];
  badges: MasteryBadge[];
  onSelectLevel: (level: LevelId) => void;
}

export default function ProgressBadgesSection({
  lessons,
  completedLessonIds,
  badges,
  onSelectLevel,
}: ProgressBadgesSectionProps) {
  const completedSet = new Set(completedLessonIds);

  return (
    <section
      id="progress-badges"
      className="border-t border-slate-200/80 bg-white py-14 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-emerald-800 mb-1.5">
            تتبع التطور والتحفيز الذاتي
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
            تقدمك حسب المستويات وأوسمة الإتقان
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            كل درس تكمله وكل تمرين تتحقق من حله يقربك خطوة من الجاهزية الكاملة للفروض والامتحانات الإشهادية.
          </p>
        </div>

        {/* Per-Level Completion Bars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {LEVELS_META.map((lvl) => {
            const levelLessons = lessons.filter((l) => l.level === lvl.id);
            const doneCount = levelLessons.filter((l) => completedSet.has(l.id)).length;
            const pct =
              levelLessons.length > 0
                ? Math.round((doneCount / levelLessons.length) * 100)
                : 0;

            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => {
                  onSelectLevel(lvl.id);
                  const el = document.getElementById('curriculum');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="text-right rounded-xl border border-slate-200 hover:border-emerald-600 bg-slate-50/50 hover:bg-white p-5 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-display font-bold text-base text-slate-900 group-hover:text-emerald-800 transition-colors">
                    {lvl.titleAr}
                  </span>
                  <span className="font-mono tabular-nums text-sm font-bold text-emerald-700">
                    {pct}%
                  </span>
                </div>

                <p dir="ltr" className="text-xs text-slate-500 text-right mb-4">
                  {lvl.titleFr}
                </p>

                <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden mb-3">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="font-mono tabular-nums">
                    {doneCount} / {levelLessons.length} دروس منجزة
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>عرض الدروس</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Mastery Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                badge.earned
                  ? 'border-emerald-300 bg-emerald-50/40'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      badge.earned
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {badge.earned ? (
                      <Award className="w-5 h-5" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                  </div>

                  <span
                    className={`text-xs font-semibold inline-flex items-center gap-1 ${
                      badge.earned ? 'text-emerald-800' : 'text-slate-500'
                    }`}
                  >
                    {badge.earned ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>مُكتسب</span>
                      </>
                    ) : (
                      <span className="font-mono tabular-nums">{badge.progressText}</span>
                    )}
                  </span>
                </div>

                <div>
                  <h3 className="font-display font-bold text-base text-slate-900">
                    {badge.titleAr}
                  </h3>
                  <p dir="ltr" className="text-xs text-slate-500 text-right">
                    {badge.subtitleFr}
                  </p>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {badge.descriptionAr}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
