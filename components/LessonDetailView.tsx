'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  FilePlus2,
  FileText,
  Languages,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import type { Lesson } from '@/src/data/svtCurriculum';
import { getQuizForLesson } from '@/src/data/masteryQuizzes';
import Science3DViewer from './Science3DViewer';
import AiVideoResourcesPanel from './AiVideoResourcesPanel';
import LessonMasteryQuiz from './LessonMasteryQuiz';

interface LessonDetailViewProps {
  lesson: Lesson;
  levelTitleAr: string;
  isLessonCompleted: boolean;
  bestQuizScore?: number;
  completedExerciseIds: string[];
  onBack: () => void;
  onCompleteExercise: (exerciseId: string) => void;
  onPassMasteryQuiz: (lessonId: string, score: number, total: number) => void;
  onAskAiTutor: (prompt?: string, tab?: 'chat' | 'generator') => void;
}

export default function LessonDetailView({
  lesson,
  levelTitleAr,
  isLessonCompleted,
  bestQuizScore,
  completedExerciseIds,
  onBack,
  onCompleteExercise,
  onPassMasteryQuiz,
  onAskAiTutor,
}: LessonDetailViewProps) {
  const [showSummarySheet, setShowSummarySheet] = useState(false);
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});

  const quizQuestions = getQuizForLesson(lesson.id);

  const handleDownloadSummary = () => {
    const lines = [
      `ملخص درس: ${lesson.titleAr}`,
      `Cours BIOF: ${lesson.titleFr}`,
      `المستوى: ${levelTitleAr} | المادة: ${lesson.subject}`,
      `الوحدة: ${lesson.unitTitleAr} (${lesson.unitTitleFr})`,
      '====================================================',
      '',
      '1. خلاصة سريعة:',
      lesson.summaryAr,
      '',
      '2. أهم نقط المراجعة للامتحان:',
      ...lesson.summarySheetPoints.map((pt, i) => `  - (${i + 1}) ${pt}`),
      '',
      '3. المصطلحات الفرنسية المفتاحية (BIOF):',
      ...lesson.glossary.map((g) => `  • ${g.fr} — ${g.ar}: ${g.definitionAr}`),
      '',
      '4. هل تعلم؟',
      `  ${lesson.didYouKnow.titleAr}: ${lesson.didYouKnow.contentAr}`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resume-${lesson.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Back bar + Header Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-extrabold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
          >
            <ArrowRight className="h-4 w-4" />
            <span>العودة إلى قائمة الدروس</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSummarySheet((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800 transition hover:bg-emerald-100"
            >
              <FileText className="h-4 w-4" />
              <span>{showSummarySheet ? 'إخفاء ورقة الملخص' : 'ملخص الدرس القابل للتحميل'}</span>
            </button>

            <button
              type="button"
              onClick={() => onAskAiTutor(undefined, 'chat')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-emerald-700"
            >
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span>اسأل الأستاذ الذكي</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
            <span className="text-emerald-700">
              {lesson.subject === 'SVT' ? 'SVT — علوم الحياة والأرض' : 'PC — الفيزياء والكيمياء'}
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-600">{lesson.unitTitleAr}</span>
            <span className="text-slate-300">•</span>
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              {lesson.durationMinutes} دقيقة
            </span>
            {isLessonCompleted && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2 py-0.5 text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                مختوم بنجاح
              </span>
            )}
          </div>

          <h1 className="font-display text-2xl font-black text-slate-900 sm:text-3xl">
            {lesson.titleAr}
          </h1>
          <p className="text-sm font-bold text-slate-500" dir="ltr">
            {lesson.titleFr}
          </p>
          <p className="pt-1 text-sm leading-relaxed text-slate-700 sm:text-base">
            {lesson.summaryAr}
          </p>
        </div>

        {/* Collapsible & Downloadable Summary Sheet */}
        {showSummarySheet && (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-emerald-950">
                ورقة المراجعة السريعة للامتحان (Fiche de révision)
              </h3>
              <button
                type="button"
                onClick={handleDownloadSummary}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-emerald-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span>تحميل الملخص (.txt)</span>
              </button>
            </div>
            <ul className="space-y-2 text-xs font-bold leading-relaxed text-slate-800 sm:text-sm">
              {lesson.summarySheetPoints.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-600 text-[11px] font-black text-white tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Interactive 3D Scientific Model */}
      <Science3DViewer
        modelType={lesson.model3d}
        captionAr={lesson.modelCaptionAr}
        captionFr={lesson.modelCaptionFr}
      />

      {/* Automated AI Video & Resource Discovery */}
      <AiVideoResourcesPanel lesson={lesson} levelTitleAr={levelTitleAr} />

      {/* Structured Bilingual Explanations */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-emerald-700" />
          <h2 className="text-lg font-black text-slate-900 sm:text-xl">
            شرح محاور الدرس بالتفصيل (عربي + BIOF)
          </h2>
        </div>

        <div className="space-y-4">
          {lesson.sections.map((section, idx) => (
            <article
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
            >
              <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="text-base font-black text-slate-900 sm:text-lg">
                  {section.headingAr}
                </h3>
                <span className="text-xs font-bold text-emerald-700" dir="ltr">
                  {section.headingFr}
                </span>
              </div>
              <p className="text-sm leading-loose text-slate-700 sm:text-base">
                {section.bodyAr}
              </p>
              {section.keyPoints.length > 0 && (
                <ul className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-xs font-bold text-slate-800 sm:text-sm">
                  {section.keyPoints.map((kp, kIdx) => (
                    <li key={kIdx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{kp}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* Bilingual BIOF Glossary + Did You Know */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
          <div className="mb-4 flex items-center gap-2">
            <Languages className="h-5 w-5 text-emerald-700" />
            <h3 className="text-base font-black text-slate-900 sm:text-lg">
              المعجم العلمي الفرنسي-العربي (Lexique BIOF)
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {lesson.glossary.map((term, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <p className="text-sm font-black text-emerald-800" dir="ltr">
                  {term.fr}
                </p>
                <p className="mt-0.5 text-xs font-extrabold text-slate-900">{term.ar}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {term.definitionAr}
                </p>
              </div>
            ))}
          </div>
        </section>

        <aside className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 lg:col-span-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-amber-800">
              <Lightbulb className="h-5 w-5" />
              <span className="text-xs font-black">هل تعلم؟ — سياق علمي مغربي</span>
            </div>
            <h4 className="text-base font-black text-slate-900">
              {lesson.didYouKnow.titleAr}
            </h4>
            <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
              {lesson.didYouKnow.contentAr}
            </p>
            {lesson.didYouKnow.moroccanContext && (
              <p className="rounded-xl bg-white/80 p-3 text-xs font-bold text-amber-900">
                في المغرب: {lesson.didYouKnow.moroccanContext}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              onAskAiTutor(`اشرح لي أكثر عن درس ${lesson.titleAr} بأسلوب مبسط بالدارجة`, 'chat')
            }
            className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-extrabold text-white transition hover:bg-emerald-700"
          >
            اسأل الأستاذ الذكي عن هذه الفقرة
          </button>
        </aside>
      </div>

      {/* Practice Exercises + On-Demand AI Exercise Generator */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-black text-slate-900">
              التمارين التطبيقية والامتحانات مع الحلول المفصلة
            </h3>
            <p className="text-xs text-slate-500">
              تدرّب خطوة بخطوة واكسب +20 EXP و +3 نقاط رتبة عند إتمام كل تمرين
            </p>
          </div>

          <button
            type="button"
            onClick={() => onAskAiTutor(undefined, 'generator')}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-700"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>ولّد تمريناً إضافياً جديداً بالذكاء الاصطناعي</span>
          </button>
        </div>

        <div className="space-y-4">
          {lesson.exercises.map((ex) => {
            const isSolved = completedExerciseIds.includes(ex.id);
            const showHint = Boolean(revealedHints[ex.id]);
            const showSol = Boolean(revealedSolutions[ex.id]);

            return (
              <div
                key={ex.id}
                className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-black text-slate-900 sm:text-base">
                    {ex.titleAr}
                  </h4>
                  <div className="flex items-center gap-2 text-xs font-extrabold">
                    <span className="rounded-lg bg-slate-200/70 px-2.5 py-1 text-slate-700">
                      {ex.type}
                    </span>
                    {isSolved && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        تم التدريب
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-800">{ex.questionAr}</p>

                {ex.frenchKeywords.length > 0 && (
                  <div className="flex flex-wrap gap-1.5" dir="ltr">
                    {ex.frenchKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-md bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600 border border-slate-200"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedHints((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-extrabold text-amber-800"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>{showHint ? 'إخفاء التلميح' : 'تلميح بدون حرق الجواب'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setRevealedSolutions((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-white"
                  >
                    {showSol ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                    <span>{showSol ? 'إخفاء الحل' : 'عرض خطوات الحل'}</span>
                  </button>

                  {!isSolved && (
                    <button
                      type="button"
                      onClick={() => onCompleteExercise(ex.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800 transition hover:bg-emerald-600 hover:text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>أنجزت التمرين (+20 EXP)</span>
                    </button>
                  )}
                </div>

                {showHint && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-bold leading-relaxed text-amber-950">
                    تلميح: {ex.hintAr}
                  </div>
                )}

                {showSol && (
                  <div className="space-y-2 rounded-xl border border-emerald-200 bg-white p-4 text-xs leading-relaxed text-slate-800 sm:text-sm">
                    <p className="font-black text-emerald-800">خطوات الحل المنهجية:</p>
                    <ol className="list-inside list-decimal space-y-1.5">
                      {ex.solutionSteps.map((st, sIdx) => (
                        <li key={sIdx}>{st}</li>
                      ))}
                    </ol>
                    <p className="border-t border-slate-100 pt-2 font-extrabold text-slate-900">
                      الجواب النهائي: {ex.finalAnswerAr}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Mandatory 10-Question Lesson Completion Confirmation Quiz */}
      <LessonMasteryQuiz
        lessonTitleAr={lesson.titleAr}
        questions={quizQuestions}
        isAlreadyCompleted={isLessonCompleted}
        bestScore={bestQuizScore}
        onPassQuiz={(score, total) => onPassMasteryQuiz(lesson.id, score, total)}
      />
    </div>
  );
}
