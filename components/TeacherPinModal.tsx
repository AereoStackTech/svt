'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock, X, AlertCircle, ShieldCheck } from 'lucide-react';
import { DEFAULT_TEACHER_PIN } from '@/lib/teacherConfig';

interface TeacherPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  expectedPin: string;
  onSuccessUnlock: () => void;
}

export default function TeacherPinModal({
  isOpen,
  onClose,
  expectedPin,
  onSuccessUnlock,
}: TeacherPinModalProps) {
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === expectedPin) {
      setError(null);
      setPinInput('');
      onSuccessUnlock();
    } else {
      setError('رمز الدخول غير صحيح. يرجى التحقق والمحاولة مجدداً.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="دخول الأستاذة المحمي"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-display font-bold text-lg">فضاء الأستاذة المحمي</h2>
                  <p className="text-xs text-slate-300">
                    خاص بتعديل الدروس وروابط الفيديو والتمارين
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="teacher-pin-input"
                  className="block text-sm font-semibold text-slate-800"
                >
                  أدخل الرمز السري للأستاذة (PIN)
                </label>
                <input
                  id="teacher-pin-input"
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="••••"
                  dir="ltr"
                  className="w-full text-center font-mono tracking-[0.4em] text-xl rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none transition-colors"
                />
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{error}</span>
                </div>
              )}

              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-800">للتجربة والاختبار: </span>
                الرمز الافتراضي هو{' '}
                <span dir="ltr" className="font-mono font-bold text-slate-900">
                  {DEFAULT_TEACHER_PIN}
                </span>{' '}
                (يمكنك تغييره لاحقاً من داخل إعدادات لوحة الأستاذة).
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>فتح لوحة التحكم</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
