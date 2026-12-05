'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Markdown from 'react-markdown';
import {
  X,
  Sparkles,
  Send,
  RotateCcw,
  Loader2,
  AlertCircle,
  BookOpen,
  RefreshCw,
} from 'lucide-react';
import type { Lesson } from '@/src/data/svtCurriculum';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  notice?: string;
}

interface AiTutorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeLesson: Lesson | null;
  levelLabelAr: string;
  trackLabel: string;
  pendingPrompt: string | null;
  onClearPendingPrompt: () => void;
}

const QUICK_PROMPTS = [
  'اشرح لي هاد الدرس ببساطة',
  'لخص لي أهم الأفكار',
  'شرح المصطلحات الفرنسية',
  'عطيني تمرين تطبيقي مع التصحيح',
];

export default function AiTutorDrawer({
  isOpen,
  onClose,
  activeLesson,
  levelLabelAr,
  trackLabel,
  pendingPrompt,
  onClearPendingPrompt,
}: AiTutorDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorState, setErrorState] = useState<{
    message: string;
    lastPrompt: string;
  } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);

  const sendMessage = useCallback(
    async (rawText: string, options?: { useOfflineGuide?: boolean; skipAppendUser?: boolean }) => {
      const trimmed = rawText.trim();
      if (!trimmed || loadingRef.current) return;

      loadingRef.current = true;
      setLoading(true);
      setErrorState(null);

      const historySnapshot = messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      if (!options?.skipAppendUser) {
        const userMsg: ChatMessage = {
          id: `u-${Date.now()}`,
          role: 'user',
          content: trimmed,
        };
        setMessages((prev) => [...prev, userMsg]);
        setInput('');
      }

      try {
        const lessonContext = activeLesson
          ? {
              levelAr: levelLabelAr,
              trackLabel,
              unitTitleAr: activeLesson.unitTitleAr,
              unitTitleFr: activeLesson.unitTitleFr,
              titleAr: activeLesson.titleAr,
              titleFr: activeLesson.titleFr,
              summaryAr: activeLesson.summaryAr,
              keyPoints: activeLesson.sections.flatMap((s) => s.keyPoints).slice(0, 8),
              glossary: activeLesson.glossary.slice(0, 8),
              sampleExercise: activeLesson.exercises[0]
                ? {
                    questionAr: activeLesson.exercises[0].questionAr,
                    solutionSteps: activeLesson.exercises[0].solutionSteps,
                    finalAnswerAr: activeLesson.exercises[0].finalAnswerAr,
                  }
                : undefined,
            }
          : undefined;

        const res = await fetch('/api/tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            lessonContext,
            history: historySnapshot,
            useOfflineGuide: Boolean(options?.useOfflineGuide),
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'حدث خطأ أثناء الحصول على الإجابة.');
        }

        const assistantMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.text,
          notice: typeof data.notice === 'string' ? data.notice : undefined,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err: unknown) {
        setErrorState({
          message:
            err instanceof Error
              ? err.message
              : 'تعذر الاتصال بالمساعد الذكي حالياً. يرجى المحاولة مرة أخرى.',
          lastPrompt: trimmed,
        });
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    [activeLesson, levelLabelAr, trackLabel, messages]
  );

  const sendMessageRef = useRef(sendMessage);
  useEffect(() => {
    sendMessageRef.current = sendMessage;
  }, [sendMessage]);

  // Trigger pending contextual prompt reliably when opened from a lesson, glossary term, or exercise
  useEffect(() => {
    if (!isOpen || !pendingPrompt) return;
    const promptToSend = pendingPrompt;
    const timer = window.setTimeout(() => {
      onClearPendingPrompt();
      void sendMessageRef.current(promptToSend);
    }, 50);
    return () => window.clearTimeout(timer);
  }, [isOpen, pendingPrompt, onClearPendingPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, errorState]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="المساعد الذكي للتلميذ"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
          />

          {/* Drawer Panel (anchored on left edge in RTL layout) */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg bg-white h-full shadow-2xl border-r border-slate-200 flex flex-col"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-base truncate">
                    المساعد الذكي لعلوم الحياة والأرض
                  </h2>
                  <p className="text-xs text-slate-300 truncate">
                    {levelLabelAr} · {trackLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([]);
                      setErrorState(null);
                    }}
                    title="بدء محادثة جديدة"
                    className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="إغلاق المساعد الذكي"
                  className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Active Lesson Context Strip */}
            {activeLesson && (
              <div className="px-5 py-3 bg-emerald-50/70 border-b border-emerald-100 flex items-center gap-2.5 text-xs text-emerald-950">
                <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" />
                <div className="min-w-0 truncate">
                  <span className="font-semibold">سياق الدرس الحالي: </span>
                  <span>{activeLesson.titleAr}</span>
                </div>
              </div>
            )}

            {/* Quick Prompt Buttons */}
            <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/70">
              <p className="text-xs font-medium text-slate-500 mb-2">
                اقتراحات سريعة للدرس الحالي:
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={loading}
                    onClick={() => void sendMessage(prompt)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-600 hover:text-emerald-800 text-xs font-medium text-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              {messages.length === 0 && !loading && (
                <div className="py-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-900">
                    مرحباً بك في فضاء المراجعة الذكية
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-sm mx-auto">
                    اسألني عن أي مفهوم علمي أو مصطلح فرنسي <span className="font-mono text-emerald-800">BIOF</span> أو منهجية الإجابة في الامتحان الوطني والجهوي، وسأشرحه لك خطوة بخطوة.
                  </p>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[92%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-50 border border-slate-200 text-slate-800'
                    }`}
                  >
                    {msg.notice && (
                      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5 mb-3">
                        {msg.notice}
                      </p>
                    )}

                    {msg.role === 'assistant' ? (
                      <div className="space-y-2 text-sm text-slate-800 leading-relaxed">
                        <Markdown
                          components={{
                            h1: ({ children }) => (
                              <h3 className="font-display font-bold text-base text-slate-900 pt-2 first:pt-0">
                                {children}
                              </h3>
                            ),
                            h2: ({ children }) => (
                              <h3 className="font-display font-bold text-base text-slate-900 pt-2 first:pt-0">
                                {children}
                              </h3>
                            ),
                            h3: ({ children }) => (
                              <h4 className="font-display font-bold text-[15px] text-slate-900 pt-2 first:pt-0">
                                {children}
                              </h4>
                            ),
                            h4: ({ children }) => (
                              <h5 className="font-display font-bold text-sm text-emerald-900 pt-1.5">
                                {children}
                              </h5>
                            ),
                            p: ({ children }) => <p className="leading-relaxed">{children}</p>,
                            strong: ({ children }) => (
                              <strong className="font-semibold text-emerald-900">{children}</strong>
                            ),
                            ul: ({ children }) => (
                              <ul className="list-disc pr-5 space-y-1.5">{children}</ul>
                            ),
                            ol: ({ children }) => (
                              <ol className="list-decimal pr-5 space-y-1.5">{children}</ol>
                            ),
                            li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                          }}
                        >
                          {msg.content}
                        </Markdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-end">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-600 inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                    <span>جاري إعداد الشرح التربوي...</span>
                  </div>
                </div>
              )}

              {errorState && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-xs text-red-900 space-y-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                    <span className="leading-relaxed">{errorState.message}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        void sendMessage(errorState.lastPrompt, { skipAppendUser: true })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>إعادة المحاولة</span>
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        void sendMessage(errorState.lastPrompt, {
                          useOfflineGuide: true,
                          skipAppendUser: true,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-semibold cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                      <span>عرض الملخص الدراسي المحلي</span>
                    </button>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="p-4 border-t border-slate-200 bg-white flex items-center gap-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                placeholder="اكتب سؤالك حول الدرس أو المصطلحات الفرنسية..."
                className="flex-1 rounded-lg border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="إرسال السؤال"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white transition-colors shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
