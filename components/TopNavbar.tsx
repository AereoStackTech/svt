'use client';

import React, { useState } from 'react';
import { Microscope, Sparkles, Menu, X, Lock, ShieldCheck } from 'lucide-react';

interface TopNavbarProps {
  isTeacherMode: boolean;
  onOpenAiTutor: () => void;
  onOpenTeacherAccess: () => void;
}

export default function TopNavbar({
  isTeacherMode,
  onOpenAiTutor,
  onOpenTeacherAccess,
}: TopNavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 text-slate-900 hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-slate-900 text-emerald-400 flex items-center justify-center shrink-0">
            <Microscope className="w-4 h-4" />
          </span>
          <span className="font-display font-bold text-base sm:text-lg tracking-tight whitespace-nowrap shrink-0">
            منصة علوم الحياة والأرض
          </span>
        </a>

        {/* Zone 2: 4 Clean Single-Line Nav Links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#curriculum"
            className="hover:text-emerald-800 transition-colors py-1 whitespace-nowrap shrink-0"
          >
            المنهاج والدروس
          </a>
          <a
            href="#teacher-notes"
            className="hover:text-emerald-800 transition-colors py-1 whitespace-nowrap shrink-0"
          >
            توجيهات الأستاذة
          </a>
          <a
            href="#progress-badges"
            className="hover:text-emerald-800 transition-colors py-1 whitespace-nowrap shrink-0"
          >
            تقدمي والأوسمة
          </a>
          <button
            type="button"
            onClick={onOpenTeacherAccess}
            className={`inline-flex items-center gap-1.5 py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isTeacherMode
                ? 'text-amber-700 font-semibold hover:text-amber-800'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            {isTeacherMode ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>لوحة الأستاذة</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>دخول الأستاذة</span>
              </>
            )}
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAiTutor}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>المساعد الذكي</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="فتح القائمة"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          <a
            href="#curriculum"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            المنهاج والدروس
          </a>
          <a
            href="#teacher-notes"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            توجيهات الأستاذة
          </a>
          <a
            href="#progress-badges"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            تقدمي والأوسمة
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenTeacherAccess();
            }}
            className="w-full text-right flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            {isTeacherMode ? (
              <>
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                <span className="text-amber-800 font-semibold">لوحة تحكم الأستاذة</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-slate-400" />
                <span>دخول الأستاذة</span>
              </>
            )}
          </button>
        </div>
      )}
    </header>
  );
}
