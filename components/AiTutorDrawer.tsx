'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import {
  Bot,
  ChevronDown,
  ChevronUp,
  FilePlus2,
  Lightbulb,
  Loader2,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type { Lesson } from '@/src/data/svtCurriculum';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isHint?: boolean;
}

interface GeneratedExercise {
  titleAr: string;
  difficulty: 'أساسي' | 'متوسط' | 'وطني / جهوي';
  questionAr: string;
  frenchKeywords: string[];
  hintAr: string;
  solutionSteps: string[];
  finalAnswerAr: string;
}

interface AiTutorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeLesson: Lesson | null;
  levelTitleAr: string;
  initialPrompt?: string | null;
  initialTab?: 'chat' | 'generator';
  onClearInitialPrompt?: () => void;
}

export default function AiTutorDrawer({
  isOpen,
  onClose,
  activeLesson,
  levelTitleAr,
  initialPrompt,
  initialTab = 'chat',
  onClearInitialPrompt,
}: AiTutorDrawerProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'generator'>(initialTab);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'مرحباً بك! أنا **الأستاذ الذكي** لمادتي **SVT والفيزياء والكيمياء (BIOF)**.\n\nتقدر تسولني بالعربية أو بالدارجة المغربية، تطلب **تلميح بدون حرق الجواب**، أو تمشي لتبويب **مولّد التمارين** باش نصايب ليك تمرين جديد مع الحل!',
    },
  ]);
  const [input, setInput] = useState('');
  const [hintMode, setHintMode] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Exercise generator state
  const [difficulty, setDifficulty] = useState<'أساسي' | 'متوسط' | 'وطني / جهوي'>('متوسط');
  const [customTopic, setCustomTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedExercises, setGeneratedExercises] = useState<GeneratedExercise[]>([]);
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<number, boolean>>({});

  const endRef = useRef<HTMLDivElement | null>(null);

  const buildLessonContext = useCallback(() => {
    if (!activeLesson) return undefined;
    return {
      levelAr: levelTitleAr,
      subject: activeLesson.subject,
      unitTitleAr: activeLesson.unitTitleAr,
      unitTitleFr: activeLesson.unitTitleFr,
      titleAr: activeLesson.titleAr,
      titleFr: activeLesson.titleFr,
      summaryAr: activeLesson.summaryAr,
      keyPoints: activeLesson.sections.flatMap((s) => s.keyPoints).slice(0, 8),
      glossary: activeLesson.glossary,
      sampleExercise: activeLesson.exercises[0]
        ? {
            questionAr: activeLesson.exercises[0].questionAr,
            solutionSteps: activeLesson.exercises[0].solutionSteps,
            finalAnswerAr: activeLesson.exercises[0].finalAnswerAr,
          }
        : undefined,
    };
  }, [activeLesson, levelTitleAr]);

  const sendMessage = useCallback(
    async (textToSend: string, forceHintMode?: boolean) => {
      const cleaned = textToSend.trim();
      if (!cleaned || isSending) return;

      const useHint = typeof forceHintMode === 'boolean' ? forceHintMode : hintMode;
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: cleaned,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setIsSending(true);

      try {
        const res = await fetch('/api/tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: useHint ? 'hint' : 'chat',
            message: cleaned,
            lessonContext: buildLessonContext(),
            history: messages.slice(-6).map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });
        const data = await res.json();
        const replyText =
          typeof data?.text === 'string' && data.text.trim()
            ? data.text
            : data?.error || 'تعذر الحصول على رد حالياً. حاول مجدداً.';
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: replyText,
            isHint: useHint,
          },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: 'حدث خطأ مؤقت في الاتصال. يرجى المحاولة بعد قليل.',
          },
        ]);
      } finally {
        setIsSending(false);
      }
    },
    [buildLessonContext, hintMode, isSending, messages]
  );

  const handleGenerateExercise = useCallback(async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'generate-exercise',
          difficulty,
          message: customTopic.trim(),
          lessonContext: buildLessonContext(),
        }),
      });
      const data = await res.json();
      if (data?.exercise) {
        setGeneratedExercises((prev) => [data.exercise as GeneratedExercise, ...prev]);
        setCustomTopic('');
      }
    } finally {
      setIsGenerating(false);
    }
  }, [buildLessonContext, customTopic, difficulty, isGenerating]);

  useEffect(() => {
    if (!isOpen) return;
    const t = window.setTimeout(() => {
      setActiveTab(initialTab);
    }, 0);
    return () => window.clearTimeout(t);
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen || !initialPrompt) return;
    const t = window.setTimeout(() => {
      setActiveTab('chat');
      void sendMessage(initialPrompt, false);
      onClearInitialPrompt?.();
    }, 80);
    return () => window.clearTimeout(t);
  }, [isOpen, initialPrompt, onClearInitialPrompt, sendMessage]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const quickChips = activeLesson
    ? [
        'شرح ليا هاد الدرس بالدارجة وببساطة',
        'شنو أهم مصطلحات BIOF اللي خاصني نحفظ؟',
        'عطيني تلميح بلا ما تحرق الجواب',
      ]
    : [
        'كيفاش نراجع مزيان للامتحان الجهوي والوطني؟',
        'عطيني الفرق بين الانقسام غير المباشر والاختزالي',
      ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-slate-950">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold">المساعد الذكي ومولّد التمارين</h2>
                  <p className="max-w-[240px] truncate text-[11px] text-slate-300">
                    {activeLesson ? activeLesson.titleAr : 'منهاج SVT و PC بالمغرب (BIOF)'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                aria-label="إغلاق المساعد"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Dual Mode Tabs */}
            <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 p-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-extrabold transition ${
                  activeTab === 'chat'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>الأستاذ الذكي (دارجة / عربية)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('generator')}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-extrabold transition ${
                  activeTab === 'generator'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                <span>مولّد التمارين المخصصة</span>
              </button>
            </div>

            {activeTab === 'chat' ? (
              <>
                {/* Messages */}
                <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs ${
                          msg.role === 'user'
                            ? 'bg-slate-900 text-white'
                            : msg.isHint
                              ? 'border border-amber-200 bg-amber-50 text-slate-900'
                              : 'border border-slate-200 bg-white text-slate-800'
                        }`}
                      >
                        {msg.isHint && (
                          <div className="mb-1.5 flex items-center gap-1 text-[11px] font-extrabold text-amber-700">
                            <Lightbulb className="h-3.5 w-3.5" />
                            <span>وضع التلميح بدون حرق الجواب</span>
                          </div>
                        )}
                        <div className="prose prose-sm max-w-none prose-headings:my-1.5 prose-headings:text-slate-900 prose-p:my-1 prose-ul:my-1 prose-li:my-0.5">
                          <Markdown>{msg.content}</Markdown>
                        </div>
                      </div>
                    </div>
                  ))}
                  {isSending && (
                    <div className="flex justify-end">
                      <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600">
                        <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                        <span>الأستاذ الذكي يحضّر الشرح...</span>
                      </div>
                    </div>
                  )}
                  <div ref={endRef} />
                </div>

                {/* Quick Chips + Hint Toggle + Input */}
                <div className="border-t border-slate-200 bg-white p-3.5 space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {quickChips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() =>
                          void sendMessage(chip, chip.includes('تلميح'))
                        }
                        disabled={isSending}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setHintMode((h) => !h)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                        hintMode
                          ? 'border-amber-400 bg-amber-50 text-amber-800'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      <span>
                        {hintMode
                          ? 'وضع التلميح مفعل (بدون حرق الجواب)'
                          : 'تفعيل وضع التلميح بدون حرق الجواب'}
                      </span>
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void sendMessage(input);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={
                        hintMode
                          ? 'اكتب سؤالك لتحصل على تلميح ذكي فقط...'
                          : 'اسأل بالعربية أو بالدارجة عن أي مفهوم SVT / PC...'
                      }
                      className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isSending || !input.trim()}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      aria-label="إرسال"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              /* Exercise Generator Tab */
              <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/70 p-4">
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <p className="text-xs font-bold text-slate-700">
                    ولّد تمريناً تطبيقياً جديداً ومخصصاً لدرس:{' '}
                    <span className="text-emerald-700">
                      {activeLesson ? activeLesson.titleAr : 'العلوم المغربية BIOF'}
                    </span>
                  </p>

                  <div className="grid grid-cols-3 gap-2">
                    {(['أساسي', 'متوسط', 'وطني / جهوي'] as const).map((diff) => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setDifficulty(diff)}
                        className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                          difficulty === diff
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    placeholder="تركيز إضافي اختياري (مثال: حساب الطاقة، منحنى، معادلة...)"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => void handleGenerateExercise()}
                    disabled={isGenerating}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-extrabold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>جاري توليد تمرين جديد...</span>
                      </>
                    ) : (
                      <>
                        <FilePlus2 className="h-4 w-4" />
                        <span>توليد تمرين تدريبي جديد</span>
                      </>
                    )}
                  </button>
                </div>

                {generatedExercises.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
                    اضغط على الزر أعلاه للحصول على تمرين أصلي جديد مع تلميح مخفي وحل مفصل خطوة بخطوة.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {generatedExercises.map((ex, idx) => (
                      <div
                        key={idx}
                        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-extrabold text-slate-900">{ex.titleAr}</h4>
                          <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                            {ex.difficulty}
                          </span>
                        </div>

                        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800">
                          {ex.questionAr}
                        </p>

                        {ex.frenchKeywords.length > 0 && (
                          <div className="flex flex-wrap gap-1.5" dir="ltr">
                            {ex.frenchKeywords.map((kw) => (
                              <span
                                key={kw}
                                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedHints((prev) => ({ ...prev, [idx]: !prev[idx] }))
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800"
                          >
                            <Lightbulb className="h-3.5 w-3.5" />
                            <span>{revealedHints[idx] ? 'إخفاء التلميح' : 'تلميح بدون حرق الحل'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedSolutions((prev) => ({
                                ...prev,
                                [idx]: !prev[idx],
                              }))
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                          >
                            {revealedSolutions[idx] ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {revealedSolutions[idx] ? 'إخفاء الحل' : 'عرض التصحيح المفصل'}
                            </span>
                          </button>
                        </div>

                        {revealedHints[idx] && (
                          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-950">
                            <strong>تلميح:</strong> {ex.hintAr}
                          </div>
                        )}

                        {revealedSolutions[idx] && (
                          <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs leading-relaxed text-slate-800">
                            <p className="font-extrabold text-emerald-900">خطوات الحل:</p>
                            <ol className="list-inside list-decimal space-y-1">
                              {ex.solutionSteps.map((step, sIdx) => (
                                <li key={sIdx}>{step}</li>
                              ))}
                            </ol>
                            <p className="border-t border-emerald-200 pt-2 font-bold text-emerald-950">
                              الخلاصة: {ex.finalAnswerAr}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
