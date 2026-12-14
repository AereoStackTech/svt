'use client';

import React from 'react';
import {
  Atom,
  BookOpen,
  Bot,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { getRankForPoints } from '@/lib/ranks';

export type ActiveTab = 'lessons' | 'arena' | 'leaderboard';

interface TopNavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenAiTutor: () => void;
  rankPoints: number;
  exp: number;
}

export default function TopNavbar({
  activeTab,
  onSelectTab,
  onOpenAiTutor,
  rankPoints,
  exp,
}: TopNavbarProps) {
  const rank = getRankForPoints(rankPoints);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => onSelectTab('lessons')}
            className="flex shrink-0 items-center gap-2.5 text-right"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs">
              <Atom className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block whitespace-nowrap text-base font-black text-slate-900">
                علوم المغرب BIOF
              </span>
              <span className="block whitespace-nowrap text-[11px] font-bold text-emerald-700">
                SVT &amp; Physique-Chimie
              </span>
            </div>
          </button>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="التنقل الرئيسي">
            <button
              type="button"
              onClick={() => onSelectTab('lessons')}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-extrabold transition ${
                activeTab === 'lessons'
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>الدروس والتمارين</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('arena')}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-extrabold transition ${
                activeTab === 'arena'
                  ? 'bg-amber-50 text-amber-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Swords className="h-4 w-4" />
              <span>ساحة التحدي 2D</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('leaderboard')}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-extrabold transition ${
                activeTab === 'leaderboard'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Trophy className="h-4 w-4" />
              <span>الرتب والمتفوقون</span>
            </button>

            <span className="mr-2 hidden items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-extrabold text-slate-700 lg:inline-flex">
              <span className="text-emerald-700">{rank.nameAr}</span>
              <span className="text-slate-300">|</span>
              <span className="tabular-nums text-amber-700">{exp} EXP</span>
            </span>
          </nav>

          {/* Zone 3: Single Primary CTA */}
          <button
            type="button"
            onClick={onOpenAiTutor}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-700 sm:px-4 sm:text-sm"
          >
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>المساعد الذكي</span>
          </button>
        </div>
      </header>

      {/* Mobile-First Thumb Bottom Navigation Bar */}
      <nav
        aria-label="تنقل الجوال"
        className="fixed right-0 bottom-0 left-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white/95 px-2 py-1.5 backdrop-blur-md md:hidden"
      >
        <button
          type="button"
          onClick={() => onSelectTab('lessons')}
          className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-extrabold transition ${
            activeTab === 'lessons' ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          <BookOpen className="h-5 w-5" />
          <span>الدروس</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('arena')}
          className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-extrabold transition ${
            activeTab === 'arena' ? 'text-amber-600' : 'text-slate-500'
          }`}
        >
          <Swords className="h-5 w-5" />
          <span>ساحة 2D</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('leaderboard')}
          className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-extrabold transition ${
            activeTab === 'leaderboard' ? 'text-slate-900' : 'text-slate-500'
          }`}
        >
          <Trophy className="h-5 w-5" />
          <span>المتفوقون</span>
        </button>

        <button
          type="button"
          onClick={onOpenAiTutor}
          className="flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-extrabold text-slate-600"
        >
          <Bot className="h-5 w-5 text-emerald-600" />
          <span>الأستاذ AI</span>
        </button>
      </nav>
    </>
  );
}
