'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowDownLeft, BookOpenCheck, Flame, Award, CheckCircle2, Sparkles } from 'lucide-react';
import heroMoroccanGeology from '@/src/assets/images/hero_moroccan_geology_1796335868556.jpg';

interface HeroSectionProps {
  totalLessons: number;
  completedLessonsCount: number;
  totalExercises: number;
  completedExercisesCount: number;
  streakDays: number;
  earnedBadgesCount: number;
  totalBadgesCount: number;
  onStartLearning: () => void;
  onOpenAiTutor: () => void;
}

export default function HeroSection({
  totalLessons,
  completedLessonsCount,
  totalExercises,
  completedExercisesCount,
  streakDays,
  earnedBadgesCount,
  totalBadgesCount,
  onStartLearning,
  onOpenAiTutor,
}: HeroSectionProps) {
  const completionPct =
    totalLessons > 0 ? Math.round((completedLessonsCount / totalLessons) * 100) : 0;

  return (
    <section id="top" className="border-b border-slate-200/80 bg-white">
      {/* Main Hero Canvas */}
      <div className="relative overflow-hidden bg-slate-950">
        <div className="absolute inset-0">
          <Image
            src={heroMoroccanGeology}
            alt="طبقات صخرية رسوبية في جبال الأطلس الكبير بالمغرب"
            fill
            priority
            referrerPolicy="no-referrer"
            className="object-cover object-center opacity-70"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-slate-950/95 via-slate-950/80 to-slate-900/50" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-medium text-amber-300/95 tracking-wide mb-4">
              التعليم الثانوي التأهيلي بالمغرب · الجذع المشترك · الأولى باكالوريا · الثانية باكالوريا (SVT &amp; PC — BIOF)
            </p>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white leading-[1.2] [text-wrap:balance] mb-5">
              أتقن علوم الحياة والأرض بفهمٍ عميق ومصطلحات فرنسية دقيقة
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl mb-8">
              دروس مشروحة بلغة عربية واضحة مقترنة بمصطلحات <span className="font-mono text-emerald-300">BIOF</span> الرسمية، فيديوهات تعليمية مدمجة، تمارين تطبيقية ووطنية مع التصحيح المنهجي، ومساعد ذكي يرافقك خطوة بخطوة نحو التفوق.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartLearning}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
              >
                <span>تصفح الدروس والوحدات</span>
                <ArrowDownLeft className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onOpenAiTutor}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-white font-medium text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                <span>اسأل المساعد الذكي</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width 4-Column Student Progress Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-200/90 py-5">
          <div className="px-4 py-2 first:pr-0">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-slate-500">نسبة الإنجاز الإجمالية</span>
              <span className="font-mono tabular-nums text-sm font-semibold text-emerald-700">
                {completionPct}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              تقدمك الشخصي عبر جميع المستويات
            </p>
          </div>

          <div className="px-4 py-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
              <BookOpenCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>الدروس المنجزة</span>
            </div>
            <p className="font-mono tabular-nums text-2xl font-bold text-slate-900">
              {completedLessonsCount}
              <span className="text-sm font-normal text-slate-400"> / {totalLessons}</span>
            </p>
            <p className="text-xs text-slate-500 mt-0.5">درس مكتمل</p>
          </div>

          <div className="px-4 py-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>التمارين المستوعبة</span>
            </div>
            <p className="font-mono tabular-nums text-2xl font-bold text-slate-900">
              {completedExercisesCount}
              <span className="text-sm font-normal text-slate-400"> / {totalExercises}</span>
            </p>
            <p className="text-xs text-slate-500 mt-0.5">تمرين تطبيقي أو وطني</p>
          </div>

          <div className="px-4 py-2 last:pl-0">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
              <Flame className="w-4 h-4 text-amber-600 shrink-0" />
              <span>المثابرة والأوسمة</span>
            </div>
            <div className="flex items-baseline gap-4">
              <p className="font-mono tabular-nums text-2xl font-bold text-slate-900">
                {streakDays}
                <span className="text-xs font-sans font-normal text-slate-500 mr-1">أيام</span>
              </p>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <p className="inline-flex items-center gap-1 font-mono tabular-nums text-sm font-semibold text-amber-700">
                <Award className="w-4 h-4 shrink-0" />
                <span>{earnedBadgesCount}/{totalBadgesCount} أوسمة</span>
              </p>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">واصل المراجعة اليومية</p>
          </div>
        </div>
      </div>
    </section>
  );
}
