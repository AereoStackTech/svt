'use client';

import React from 'react';
import Image from 'next/image';
import {
  PlayCircle,
  Sparkles,
  FileCheck2,
  CheckCircle2,
  Circle,
  Video,
  AlertCircle,
} from 'lucide-react';
import { parseVideoUrl } from '@/lib/videoUtils';
import type { Lesson } from '@/src/data/svtCurriculum';
import unitGeologyImg from '@/src/assets/images/unit_geodynamics_strata_1796335869724.jpg';
import unitBiologyImg from '@/src/assets/images/unit_genetics_cell_1796335870598.jpg';
import unitEcologyImg from '@/src/assets/images/unit_ecology_atlas_1796335871093.jpg';

interface VideoPlayerCardProps {
  lesson: Lesson;
  isCompleted: boolean;
  isTeacherMode: boolean;
  onToggleComplete: () => void;
  onAskAiAboutLesson: () => void;
  onJumpToExercises: () => void;
  onTeacherQuickEditVideo?: () => void;
}

export default function VideoPlayerCard({
  lesson,
  isCompleted,
  isTeacherMode,
  onToggleComplete,
  onAskAiAboutLesson,
  onJumpToExercises,
  onTeacherQuickEditVideo,
}: VideoPlayerCardProps) {
  const parsed = parseVideoUrl(lesson.videoUrl);

  const fallbackImage =
    lesson.unitTheme === 'geology'
      ? unitGeologyImg
      : lesson.unitTheme === 'ecology'
        ? unitEcologyImg
        : unitBiologyImg;

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      {/* 16:9 Media Stage */}
      <div className="relative w-full aspect-video bg-slate-950">
        {parsed.kind === 'youtube' || parsed.kind === 'vimeo' ? (
          <iframe
            src={parsed.embedUrl}
            title={`فيديو الدرس: ${lesson.titleAr}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : parsed.kind === 'direct' ? (
          <video
            key={parsed.src}
            src={parsed.src}
            controls
            playsInline
            className="w-full h-full object-contain bg-black"
          >
            متصفحك لا يدعم تشغيل هذا الفيديو مباشرة.
          </video>
        ) : parsed.kind === 'invalid' ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-900 text-slate-200">
            <AlertCircle className="w-10 h-10 text-amber-400 mb-3" />
            <p className="font-semibold text-base mb-1">تعذر تحميل رابط الفيديو</p>
            <p className="text-sm text-slate-400 max-w-md">{parsed.message}</p>
            {isTeacherMode && onTeacherQuickEditVideo && (
              <button
                type="button"
                onClick={onTeacherQuickEditVideo}
                className="mt-4 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                تصحيح رابط الفيديو
              </button>
            )}
          </div>
        ) : (
          <div className="relative w-full h-full flex flex-col items-center justify-center p-6 sm:p-10 text-center overflow-hidden">
            <Image
              src={fallbackImage}
              alt={lesson.titleAr}
              fill
              referrerPolicy="no-referrer"
              className="object-cover opacity-25 scale-105"
              sizes="(max-width: 1024px) 100vw, 70vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/75 to-slate-900/65" />

            <div className="relative z-10 max-w-lg flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-amber-300 mb-4">
                <PlayCircle className="w-7 h-7" />
              </div>

              <h3 className="font-display font-bold text-lg sm:text-xl text-white mb-2">
                فيديو الدرس قريباً — في انتظار إضافة الرابط من طرف الأستاذة
              </h3>

              <p className="text-sm text-slate-300 leading-relaxed">
                يمكنك في الأثناء استكشاف الشرح المكتوب بالأسفل، مراجعة قاموس المصطلحات الفرنسية، أو طرح أسئلتك مباشرة على المساعد الذكي.
              </p>

              {isTeacherMode && onTeacherQuickEditVideo && (
                <button
                  type="button"
                  onClick={onTeacherQuickEditVideo}
                  className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Video className="w-4 h-4 shrink-0" />
                  <span>إضافة رابط فيديو YouTube أو رابط مباشر</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Quick Action Bar Below Player */}
      <div className="px-4 sm:px-6 py-4 bg-slate-50/80 border-t border-slate-200/90 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onAskAiAboutLesson}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>اسأل المساعد الذكي عن هاد الدرس</span>
          </button>

          <button
            type="button"
            onClick={onJumpToExercises}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileCheck2 className="w-4 h-4 text-slate-600 shrink-0" />
            <span>انتقل للتمارين ({lesson.exercises.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleComplete}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
            isCompleted
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
              : 'bg-white border-slate-300 text-slate-700 hover:border-emerald-600 hover:text-emerald-800'
          }`}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>تم إتمام الدرس</span>
            </>
          ) : (
            <>
              <Circle className="w-4 h-4 text-slate-400 shrink-0" />
              <span>تحديد الدرس كمكتمل</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
