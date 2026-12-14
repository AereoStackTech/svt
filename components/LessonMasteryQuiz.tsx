'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  HelpCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { QuizQuestion } from '@/src/data/masteryQuizzes';
import { REWARDS } from '@/lib/ranks';

interface LessonMasteryQuizProps {
  lessonTitleAr: string;
  questions: QuizQuestion[];
  isAlreadyCompleted: boolean;
  bestScore?: number;
  onPassQuiz: (score: number, total: number) => void;
}

const PASS_THRESHOLD = 7;

export default function LessonMasteryQuiz({
  lessonTitleAr,
  questions,
  isAlreadyCompleted,
  bestScore,
  onPassQuiz,
}: LessonMasteryQuizProps) {
  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [awardedThisRun, setAwardedThisRun] = useState(false);

  const total = questions.length;
  const currentQuestion = questions[currentIndex];
  const passed = score >= PASS_THRESHOLD;

  const handleReset = () => {
    setStarted(true);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
    setAwardedThisRun(false);
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < total) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
      const finalScore = score;
      if (finalScore >= PASS_THRESHOLD && !awardedThisRun) {
        setAwardedThisRun(true);
        onPassQuiz(finalScore, total);
      }
    }
  };

  if (total === 0) return null;

  return (
    <section
      id="mastery-quiz-section"
      className="rounded-2xl border-2 border-emerald-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              اختبار تأكيد ختم الدرس (10 أسئلة إجبارية)
            </h3>
            <p className="text-xs text-slate-600">
              أجب بشكل صحيح على {PASS_THRESHOLD}/{total} أسئلة على الأقل لختم الدرس وكسب +{REWARDS.LESSON_QUIZ_PASS_EXP} EXP و +{REWARDS.LESSON_QUIZ_PASS_RANK} نقطة رتبة
            </p>
          </div>
        </div>

        {isAlreadyCompleted && (
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>
              الدرس مختوم {typeof bestScore === 'number' ? `(${bestScore}/${total})` : ''}
            </span>
          </div>
        )}
      </div>

      {!started && !finished && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl bg-slate-50 p-5 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <p className="text-sm font-bold text-slate-900">
              هل أنت مستعد لإثبات إتقانك لدرس &laquo;{lessonTitleAr}&raquo;؟
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              يغطي هذا الاختبار المفاهيم الأساسية، المصطلحات الفرنسية BIOF، وأسئلة الفروض والامتحانات الجهوية والوطنية.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Sparkles className="h-4 w-4" />
            <span>{isAlreadyCompleted ? 'إعادة الاختبار لتحسين النتيجة' : 'ابدأ اختبار ختم الدرس'}</span>
          </button>
        </div>
      )}

      {started && !finished && currentQuestion && (
        <div className="space-y-5">
          {/* Progress header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span className="tabular-nums">
                السؤال {currentIndex + 1} من {total}
              </span>
              <span className="tabular-nums text-emerald-700">
                الإجابات الصحيحة: {score}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                {currentQuestion.frenchHint && (
                  <p
                    className="mb-1.5 text-xs font-bold text-emerald-700"
                    dir="ltr"
                  >
                    BIOF: {currentQuestion.frenchHint}
                  </p>
                )}
                <h4 className="text-base font-extrabold leading-relaxed text-slate-900 sm:text-lg">
                  {currentQuestion.questionAr}
                </h4>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const isAnswered = selectedOption !== null;
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;

                  let cardStyle =
                    'border-slate-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/40';
                  if (isAnswered) {
                    if (isCorrect) {
                      cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                    } else if (isSelected && !isCorrect) {
                      cardStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                    } else {
                      cardStyle = 'border-slate-200 bg-slate-50 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-right text-sm font-bold transition ${cardStyle}`}
                    >
                      <span className="leading-snug">{opt}</span>
                      {isAnswered && isCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div
                  className={`rounded-xl border p-4 text-sm leading-relaxed ${
                    selectedOption === currentQuestion.correctIndex
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                      : 'border-amber-200 bg-amber-50 text-amber-950'
                  }`}
                >
                  <div className="mb-1 flex items-center gap-1.5 font-extrabold">
                    <HelpCircle className="h-4 w-4" />
                    <span>
                      {selectedOption === currentQuestion.correctIndex
                        ? 'أحسنت! إجابة صحيحة'
                        : 'توضيح علمي سريع:'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm">{currentQuestion.explanationAr}</p>
                </div>
              )}

              {selectedOption !== null && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-emerald-700"
                  >
                    <span>{currentIndex + 1 < total ? 'السؤال الموالي' : 'عرض النتيجة النهائية'}</span>
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {finished && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`rounded-2xl border p-6 text-center ${
            passed
              ? 'border-emerald-300 bg-emerald-50/70'
              : 'border-amber-300 bg-amber-50/70'
          }`}
        >
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
            {passed ? (
              <Trophy className="h-8 w-8 text-amber-500" />
            ) : (
              <Award className="h-8 w-8 text-amber-600" />
            )}
          </div>
          <h4 className="text-xl font-extrabold text-slate-900">
            {passed ? 'مبروك! تم تأكيد ختم الدرس بنجاح' : 'اقتربت جداً! حاول مرة أخرى لختم الدرس'}
          </h4>
          <p className="mt-1 text-3xl font-black tabular-nums text-emerald-700">
            {score} / {total}
          </p>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
            {passed
              ? isAlreadyCompleted
                ? 'أداء رائع! حافظت على إتقانك لهذا الدرس بنجاح.'
                : `رائع! تمت إضافة +${REWARDS.LESSON_QUIZ_PASS_EXP} EXP و +${REWARDS.LESSON_QUIZ_PASS_RANK} نقطة رتبة إلى رصيدك.`
              : `تحتاج إلى ${PASS_THRESHOLD} إجابات صحيحة على الأقل لختم الدرس وكسب نقاط الرتبة. راجع الملخص وأعد المحاولة!`}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <RotateCcw className="h-4 w-4" />
              <span>إعادة الاختبار</span>
            </button>
          </div>
        </motion.div>
      )}
    </section>
  );
}
