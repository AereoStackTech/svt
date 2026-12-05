'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  Sparkles,
  HelpCircle,
  Pencil,
  Video,
  Plus,
  Trash2,
  Languages,
} from 'lucide-react';
import type { Lesson, GlossaryItem } from '@/src/data/svtCurriculum';
import VideoPlayerCard from './VideoPlayerCard';

interface LessonDetailViewProps {
  lesson: Lesson;
  levelLabelAr: string;
  isCompleted: boolean;
  completedExerciseIds: string[];
  isTeacherMode: boolean;
  onToggleLessonComplete: (lessonId: string) => void;
  onToggleExerciseComplete: (exerciseId: string) => void;
  onAskAiPrompt: (prompt: string) => void;
  onTeacherEditLesson: (lesson: Lesson) => void;
  onTeacherEditVideo: (lesson: Lesson) => void;
  onTeacherAddExercise: (lesson: Lesson) => void;
  onTeacherDeleteLesson: (lessonId: string) => void;
}

export default function LessonDetailView({
  lesson,
  levelLabelAr,
  isCompleted,
  completedExerciseIds,
  isTeacherMode,
  onToggleLessonComplete,
  onToggleExerciseComplete,
  onAskAiPrompt,
  onTeacherEditLesson,
  onTeacherEditVideo,
  onTeacherAddExercise,
  onTeacherDeleteLesson,
}: LessonDetailViewProps) {
  const [selectedTerm, setSelectedTerm] = useState<GlossaryItem | null>(null);
  const [openHintIds, setOpenHintIds] = useState<Record<string, boolean>>({});
  const [openSolutionIds, setOpenSolutionIds] = useState<Record<string, boolean>>({});
  const [studentAttempts, setStudentAttempts] = useState<Record<string, string>>({});
  const [confirmDeleteLesson, setConfirmDeleteLesson] = useState(false);

  const trackLabel =
    lesson.track === 'SVT'
      ? 'مسلك SVT'
      : lesson.track === 'PC'
        ? 'مسلك PC'
        : 'مشترك (SVT & PC)';

  const jumpToExercises = () => {
    const el = document.getElementById('lesson-exercises');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <article className="space-y-8">
      {/* Teacher-only inline management strip (never rendered in Student Mode) */}
      {isTeacherMode && (
        <div className="rounded-xl border border-amber-300 bg-amber-50/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-semibold text-amber-950">
            أدوات الأستاذة للدرس الحالي
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onTeacherEditVideo(lesson)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              <span>تحديث رابط الفيديو</span>
            </button>
            <button
              type="button"
              onClick={() => onTeacherEditLesson(lesson)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>تعديل الدرس</span>
            </button>
            <button
              type="button"
              onClick={() => onTeacherAddExercise(lesson)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة تمرين</span>
            </button>
            {!confirmDeleteLesson ? (
              <button
                type="button"
                onClick={() => setConfirmDeleteLesson(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف الدرس</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteLesson(false);
                    onTeacherDeleteLesson(lesson.id);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 text-xs font-semibold cursor-pointer"
                >
                  تأكيد الحذف
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteLesson(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-medium cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lesson Editorial Header */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
          <span>{levelLabelAr}</span>
          <span aria-hidden="true">·</span>
          <span>{trackLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{lesson.unitTitleAr}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{lesson.durationMinutes} دقيقة</span>
          <span aria-hidden="true">·</span>
          <span className="text-emerald-800">{lesson.difficulty}</span>
        </div>

        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 leading-snug [text-wrap:balance]">
          {lesson.titleAr}
        </h2>

        <p dir="ltr" className="text-sm sm:text-base font-medium text-emerald-800/90 text-right">
          {lesson.titleFr} — <span className="text-slate-500 font-normal">{lesson.unitTitleFr}</span>
        </p>

        <p className="text-base text-slate-600 leading-relaxed max-w-3xl pt-1">
          {lesson.summaryAr}
        </p>
      </header>

      {/* Inline Video Player */}
      <VideoPlayerCard
        lesson={lesson}
        isCompleted={isCompleted}
        isTeacherMode={isTeacherMode}
        onToggleComplete={() => onToggleLessonComplete(lesson.id)}
        onAskAiAboutLesson={() =>
          onAskAiPrompt(`اشرح لي درس "${lesson.titleAr}" (${lesson.titleFr}) ببساطة مع أهم النقاط.`)
        }
        onJumpToExercises={jumpToExercises}
        onTeacherQuickEditVideo={() => onTeacherEditVideo(lesson)}
      />

      {/* Structured Bilingual Lesson Content */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-8">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-emerald-700 shrink-0" />
            <h3 className="font-display font-bold text-xl text-slate-900">
              ملخص وشرح محاور الدرس
            </h3>
          </div>
          <span className="text-xs font-medium text-slate-500 font-mono tabular-nums">
            {lesson.sections.length} محاور أساسية
          </span>
        </div>

        <div className="divide-y divide-slate-100 space-y-8">
          {lesson.sections.map((section, idx) => (
            <div key={idx} className={idx > 0 ? 'pt-8' : ''}>
              <div className="mb-3">
                <h4 className="font-display font-bold text-lg text-slate-900">
                  {String(idx + 1).padStart(2, '0')}. {section.headingAr}
                </h4>
                <p dir="ltr" className="text-xs sm:text-sm font-medium text-slate-500 text-right mt-0.5">
                  {section.headingFr}
                </p>
              </div>

              <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed mb-4">
                {section.bodyAr}
              </p>

              {section.keyPoints.length > 0 && (
                <ul className="space-y-2.5 pr-1">
                  {section.keyPoints.map((point, pIdx) => (
                    <li
                      key={pIdx}
                      className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed"
                    >
                      <span className="font-mono tabular-nums text-xs font-semibold text-emerald-700 mt-1 shrink-0">
                        {pIdx + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Interactive BIOF French-Arabic Glossary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Languages className="w-5 h-5 text-emerald-700 shrink-0" />
            <div>
              <h3 className="font-display font-bold text-xl text-slate-900">
                قاموس المصطلحات العلمية (BIOF)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                اضغط على أي مصطلح فرنسي للاطلاع على تعريفه الدقيق أو طلب مثال من المساعد الذكي
              </p>
            </div>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {lesson.glossary.length} مصطلح
          </span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {lesson.glossary.map((item) => {
            const isActive = selectedTerm?.fr === item.fr;
            return (
              <button
                key={item.fr}
                type="button"
                onClick={() =>
                  setSelectedTerm((prev) => (prev?.fr === item.fr ? null : item))
                }
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm transition-colors cursor-pointer border ${
                  isActive
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-emerald-600 hover:bg-emerald-50/40'
                }`}
              >
                <span dir="ltr" className="font-semibold">
                  {item.fr}
                </span>
                <span className={isActive ? 'text-slate-400' : 'text-slate-400'} aria-hidden="true">
                  —
                </span>
                <span className={isActive ? 'text-emerald-300' : 'text-slate-600'}>
                  {item.ar}
                </span>
              </button>
            );
          })}
        </div>

        {selectedTerm && (
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-slate-900">
                <span dir="ltr" className="text-emerald-800">
                  {selectedTerm.fr}
                </span>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span>{selectedTerm.ar}</span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {selectedTerm.definitionAr}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onAskAiPrompt(
                  `اشرح لي المصطلح العلمي "${selectedTerm.fr}" (${selectedTerm.ar}) بمثال واضح من درس "${lesson.titleAr}".`
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>اشرحه بمثال</span>
            </button>
          </div>
        )}
      </section>

      {/* "فكرة علمية / هل تعلم؟" Curiosity Card */}
      <section className="rounded-xl border border-amber-200/90 bg-amber-50/60 p-6 sm:p-7">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-amber-100 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-800">
              <span>فكرة علمية · هل تعلم؟</span>
              {lesson.didYouKnow.moroccanContext && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-700/90">{lesson.didYouKnow.moroccanContext}</span>
                </>
              )}
            </div>
            <h3 className="font-display font-bold text-lg text-slate-900">
              {lesson.didYouKnow.titleAr}
            </h3>
            <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
              {lesson.didYouKnow.contentAr}
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Exercises & Self-Check Section */}
      <section
        id="lesson-exercises"
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 scroll-mt-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-display font-bold text-xl text-slate-900">
              التمارين والتطبيقات مع التصحيح المنهجي
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              جرّب صياغة جوابك أولاً ثم افتح خطوات الحل للتحقق من منهجيتك وتثبيت المكتسبات.
            </p>
          </div>
          {isTeacherMode && (
            <button
              type="button"
              onClick={() => onTeacherAddExercise(lesson)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة تمرين جديد</span>
            </button>
          )}
        </div>

        {lesson.exercises.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <p className="text-slate-700 font-medium">
              لا توجد تمارين مضافة لهذا الدرس بعد.
            </p>
            <p className="text-sm text-slate-500">
              يمكنك طلب تمرين تطبيقي مخصص مع التصحيح من المساعد الذكي مباشرة.
            </p>
            <button
              type="button"
              onClick={() =>
                onAskAiPrompt(`عطيني تمرين تطبيقي مع التصحيح حول درس "${lesson.titleAr}".`)
              }
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>اطلب تمريناً من المساعد الذكي</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80 space-y-8">
            {lesson.exercises.map((ex, idx) => {
              const isSolved = completedExerciseIds.includes(ex.id);
              const showHint = Boolean(openHintIds[ex.id]);
              const showSolution = Boolean(openSolutionIds[ex.id]);

              return (
                <div key={ex.id} className={idx > 0 ? 'pt-8' : ''}>
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                        <span className="font-mono tabular-nums">تمرين {idx + 1}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-800 font-semibold">تمرين {ex.type}</span>
                        {ex.frenchKeywords.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span dir="ltr" className="text-slate-500">
                              {ex.frenchKeywords.join(' / ')}
                            </span>
                          </>
                        )}
                      </div>
                      <h4 className="font-display font-bold text-lg text-slate-900">
                        {ex.titleAr}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleExerciseComplete(ex.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border whitespace-nowrap shrink-0 cursor-pointer ${
                        isSolved
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-slate-300 text-slate-600 hover:border-emerald-600 hover:text-emerald-800'
                      }`}
                    >
                      {isSolved ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          <span>تم استيعاب التمرين</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-3.5 h-3.5 text-slate-400" />
                          <span>حدّده كمنجز</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-[15px] sm:text-base text-slate-800 leading-relaxed mb-4">
                    {ex.questionAr}
                  </p>

                  {/* Student Self-Attempt Box */}
                  <div className="mb-4">
                    <label
                      htmlFor={`attempt-${ex.id}`}
                      className="block text-xs font-medium text-slate-500 mb-1.5"
                    >
                      مسودة محاولتك الشخصية (للتفكير قبل رؤية التصحيح)
                    </label>
                    <textarea
                      id={`attempt-${ex.id}`}
                      rows={2}
                      value={studentAttempts[ex.id] ?? ''}
                      onChange={(e) =>
                        setStudentAttempts((prev) => ({
                          ...prev,
                          [ex.id]: e.target.value,
                        }))
                      }
                      placeholder="اكتب خطوات تحليلك أو استنتاجك الأولي هنا..."
                      className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Interactive Controls for Hint & Collapsible Solution */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    {ex.hintAr && (
                      <button
                        type="button"
                        onClick={() =>
                          setOpenHintIds((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                        <span>{showHint ? 'إخفاء التلميح' : 'تلميح للمساعدة'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setOpenSolutionIds((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <span>{showSolution ? 'إخفاء التصحيح المفصل' : 'إظهار التصحيح خطوة بخطوة'}</span>
                      {showSolution ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onAskAiPrompt(
                          `أحتاج مساعدة إضافية في فهم هذا التمرين من درس "${lesson.titleAr}": ${ex.questionAr}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-emerald-800 hover:bg-emerald-50 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>ناقش التمرين مع المساعد الذكي</span>
                    </button>
                  </div>

                  {showHint && ex.hintAr && (
                    <div className="mt-3 rounded-lg bg-amber-50/70 border border-amber-200 px-4 py-3 text-sm text-amber-950">
                      <span className="font-semibold">تلميح منهجي: </span>
                      {ex.hintAr}
                    </div>
                  )}

                  {showSolution && (
                    <div className="mt-4 rounded-lg bg-emerald-50/50 border border-emerald-200/90 p-4 sm:p-5 space-y-3">
                      <p className="text-xs font-bold text-emerald-900">
                        عناصر الإجابة والتصحيح المنهجي
                      </p>
                      <ol className="space-y-2 text-sm text-slate-800 leading-relaxed">
                        {ex.solutionSteps.map((step, sIdx) => (
                          <li key={sIdx} className="flex items-start gap-2.5">
                            <span className="font-mono tabular-nums text-xs font-bold text-emerald-800 mt-0.5 shrink-0">
                              {sIdx + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                      <div className="pt-2.5 border-t border-emerald-200/80 text-sm text-slate-900">
                        <span className="font-bold text-emerald-900">الخلاصة / الجواب النهائي: </span>
                        {ex.finalAnswerAr}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </article>
  );
}
