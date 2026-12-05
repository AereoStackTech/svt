'use client';

import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  BookOpen,
  FileCheck2,
  Megaphone,
  Database,
  Plus,
  Pencil,
  Trash2,
  Video,
  Pin,
  Download,
  Upload,
  RotateCcw,
  LogOut,
  Check,
  AlertCircle,
  KeyRound,
  Save,
} from 'lucide-react';
import {
  LEVELS_META,
  type ExerciseItem,
  type GlossaryItem,
  type Lesson,
  type LessonSection,
  type LevelId,
  type TeacherNote,
  type TrackId,
  type UnitTheme,
} from '@/src/data/svtCurriculum';
import { buildBackupJson, parseBackupJson } from '@/lib/svtStorage';
import { parseVideoUrl } from '@/lib/videoUtils';

export type TeacherTab = 'lessons' | 'exercises' | 'notes' | 'backup';

interface TeacherDashboardModalProps {
  isOpen: boolean;
  initialTab: TeacherTab;
  initialFocusLessonId?: string | null;
  initialEditMode?: 'none' | 'edit-lesson' | 'edit-video' | 'add-exercise';
  onClose: () => void;
  onLockTeacherMode: () => void;
  lessons: Lesson[];
  notes: TeacherNote[];
  onSaveLessons: (nextLessons: Lesson[]) => void;
  onSaveNotes: (nextNotes: TeacherNote[]) => void;
  onResetDefaults: () => void;
  onUpdatePin: (newPin: string) => void;
}

function createEmptyLesson(level: LevelId = '1bac'): Lesson {
  return {
    id: `custom-${Date.now()}`,
    level,
    track: 'ALL',
    unitId: `${level}-custom-u`,
    unitTitleAr: 'الوحدة 1: محور جديد',
    unitTitleFr: 'Unité 1 : Nouveau thème',
    unitTheme: 'geology',
    order: 10,
    titleAr: '',
    titleFr: '',
    durationMinutes: 30,
    difficulty: 'متوسط',
    videoUrl: '',
    summaryAr: '',
    sections: [
      {
        headingAr: 'المحور الأول للدرس',
        headingFr: 'Axe 1 du cours',
        bodyAr: '',
        keyPoints: [''],
      },
    ],
    glossary: [{ fr: '', ar: '', definitionAr: '' }],
    didYouKnow: {
      titleAr: 'فكرة علمية مهمة',
      contentAr: '',
      moroccanContext: '',
    },
    exercises: [],
  };
}

function createEmptyExercise(): ExerciseItem {
  return {
    id: `ex-${Date.now()}`,
    titleAr: '',
    type: 'تطبيقي',
    questionAr: '',
    frenchKeywords: [],
    hintAr: '',
    solutionSteps: [''],
    finalAnswerAr: '',
  };
}

function createEmptyNote(): TeacherNote {
  return {
    id: `note-${Date.now()}`,
    titleAr: '',
    contentAr: '',
    category: 'توجيه منهجي',
    level: 'all',
    track: 'ALL',
    pinned: false,
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export default function TeacherDashboardModal({
  isOpen,
  initialTab,
  initialFocusLessonId,
  initialEditMode = 'none',
  onClose,
  onLockTeacherMode,
  lessons,
  notes,
  onSaveLessons,
  onSaveNotes,
  onResetDefaults,
  onUpdatePin,
}: TeacherDashboardModalProps) {
  const targetInitLesson = initialFocusLessonId
    ? lessons.find((l) => l.id === initialFocusLessonId) ?? null
    : null;

  const [activeTab, setActiveTab] = useState<TeacherTab>(initialTab);
  const [levelFilter, setLevelFilter] = useState<LevelId | 'all'>(
    targetInitLesson && initialEditMode === 'edit-video' ? targetInitLesson.level : 'all'
  );
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Lesson editor state
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(() =>
    targetInitLesson && initialEditMode === 'edit-lesson'
      ? JSON.parse(JSON.stringify(targetInitLesson))
      : null
  );
  const [isCreatingLesson, setIsCreatingLesson] = useState(false);

  // Quick video inline editor
  const [videoDrafts, setVideoDrafts] = useState<Record<string, string>>(() => {
    const draftMap: Record<string, string> = {};
    for (const l of lessons) {
      draftMap[l.id] = l.videoUrl;
    }
    return draftMap;
  });
  const [highlightedVideoLessonId, setHighlightedVideoLessonId] = useState<string | null>(
    targetInitLesson && initialEditMode === 'edit-video' ? targetInitLesson.id : null
  );

  // Exercise manager state
  const [selectedExerciseLessonId, setSelectedExerciseLessonId] = useState<string>(
    targetInitLesson?.id ?? lessons[0]?.id ?? ''
  );
  const [editingExercise, setEditingExercise] = useState<ExerciseItem | null>(() =>
    targetInitLesson && initialEditMode === 'add-exercise' ? createEmptyExercise() : null
  );
  const [isCreatingExercise, setIsCreatingExercise] = useState(
    Boolean(targetInitLesson && initialEditMode === 'add-exercise')
  );
  const [exerciseKeywordsText, setExerciseKeywordsText] = useState('');
  const [exerciseStepsText, setExerciseStepsText] = useState('');

  // Note manager state
  const [editingNote, setEditingNote] = useState<TeacherNote | null>(null);
  const [isCreatingNote, setIsCreatingNote] = useState(false);

  // Backup & PIN state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [pendingDeleteLessonId, setPendingDeleteLessonId] = useState<string | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
  };

  // --- Video URL inline save ---
  const handleSaveVideoUrl = (lessonId: string, urlValue: string) => {
    const trimmed = urlValue.trim();
    if (trimmed) {
      const parsed = parseVideoUrl(trimmed);
      if (parsed.kind === 'invalid') {
        showToast('error', parsed.message);
        return;
      }
    }
    const next = lessons.map((l) =>
      l.id === lessonId ? { ...l, videoUrl: trimmed } : l
    );
    onSaveLessons(next);
    setVideoDrafts((prev) => ({ ...prev, [lessonId]: trimmed }));
    showToast(
      'success',
      trimmed ? 'تم حفظ رابط الفيديو وتحديثه في صفحة الدرس.' : 'تمت إزالة رابط الفيديو بنجاح.'
    );
  };

  // --- Lesson Create/Edit Save ---
  const handleSaveLessonForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLesson) return;

    if (!editingLesson.titleAr.trim() || !editingLesson.titleFr.trim()) {
      showToast('error', 'يرجى إدخال عنوان الدرس بالعربية والفرنسية.');
      return;
    }

    if (editingLesson.videoUrl.trim()) {
      const parsed = parseVideoUrl(editingLesson.videoUrl.trim());
      if (parsed.kind === 'invalid') {
        showToast('error', parsed.message);
        return;
      }
    }

    const cleanedLesson: Lesson = {
      ...editingLesson,
      titleAr: editingLesson.titleAr.trim(),
      titleFr: editingLesson.titleFr.trim(),
      unitTitleAr: editingLesson.unitTitleAr.trim() || 'وحدة دراسية',
      unitTitleFr: editingLesson.unitTitleFr.trim() || 'Unité',
      summaryAr: editingLesson.summaryAr.trim(),
      videoUrl: editingLesson.videoUrl.trim(),
      sections: editingLesson.sections
        .filter((s) => s.headingAr.trim() || s.bodyAr.trim())
        .map((s) => ({
          ...s,
          keyPoints: s.keyPoints.map((k) => k.trim()).filter(Boolean),
        })),
      glossary: editingLesson.glossary.filter((g) => g.fr.trim() && g.ar.trim()),
    };

    const nextLessons = isCreatingLesson
      ? [...lessons, cleanedLesson]
      : lessons.map((l) => (l.id === cleanedLesson.id ? cleanedLesson : l));

    onSaveLessons(nextLessons);
    setEditingLesson(null);
    setIsCreatingLesson(false);
    showToast(
      'success',
      isCreatingLesson ? 'تمت إضافة الدرس الجديد إلى المنهاج.' : 'تم حفظ تعديلات الدرس بنجاح.'
    );
  };

  const handleDeleteLesson = (lessonId: string) => {
    const next = lessons.filter((l) => l.id !== lessonId);
    onSaveLessons(next);
    setPendingDeleteLessonId(null);
    showToast('success', 'تم حذف الدرس من المنهاج.');
  };

  // --- Exercise CRUD ---
  const activeExerciseLesson = lessons.find((l) => l.id === selectedExerciseLessonId) ?? null;

  const openExerciseForm = (ex?: ExerciseItem) => {
    if (ex) {
      setEditingExercise({ ...ex });
      setExerciseKeywordsText(ex.frenchKeywords.join(', '));
      setExerciseStepsText(ex.solutionSteps.join('\n'));
      setIsCreatingExercise(false);
    } else {
      setEditingExercise(createEmptyExercise());
      setExerciseKeywordsText('');
      setExerciseStepsText('');
      setIsCreatingExercise(true);
    }
  };

  const handleSaveExerciseForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExercise || !activeExerciseLesson) return;

    if (!editingExercise.titleAr.trim() || !editingExercise.questionAr.trim()) {
      showToast('error', 'يرجى إدخال عنوان التمرين ونص السؤال.');
      return;
    }

    const cleanedEx: ExerciseItem = {
      ...editingExercise,
      titleAr: editingExercise.titleAr.trim(),
      questionAr: editingExercise.questionAr.trim(),
      hintAr: editingExercise.hintAr.trim(),
      finalAnswerAr: editingExercise.finalAnswerAr.trim(),
      frenchKeywords: exerciseKeywordsText
        .split(/[,،]/)
        .map((k) => k.trim())
        .filter(Boolean),
      solutionSteps: exerciseStepsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const nextLessons = lessons.map((l) => {
      if (l.id !== activeExerciseLesson.id) return l;
      const nextExercises = isCreatingExercise
        ? [...l.exercises, cleanedEx]
        : l.exercises.map((ex) => (ex.id === cleanedEx.id ? cleanedEx : ex));
      return { ...l, exercises: nextExercises };
    });

    onSaveLessons(nextLessons);
    setEditingExercise(null);
    setIsCreatingExercise(false);
    showToast(
      'success',
      isCreatingExercise ? 'تمت إضافة التمرين وحله إلى الدرس.' : 'تم تحديث التمرين بنجاح.'
    );
  };

  const handleDeleteExercise = (lessonId: string, exerciseId: string) => {
    const nextLessons = lessons.map((l) =>
      l.id === lessonId
        ? { ...l, exercises: l.exercises.filter((ex) => ex.id !== exerciseId) }
        : l
    );
    onSaveLessons(nextLessons);
    showToast('success', 'تم حذف التمرين.');
  };

  // --- Teacher Notes CRUD ---
  const handleSaveNoteForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNote) return;
    if (!editingNote.titleAr.trim() || !editingNote.contentAr.trim()) {
      showToast('error', 'يرجى إدخال عنوان ومحتوى الملاحظة.');
      return;
    }

    const cleanedNote: TeacherNote = {
      ...editingNote,
      titleAr: editingNote.titleAr.trim(),
      contentAr: editingNote.contentAr.trim(),
    };

    const nextNotes = isCreatingNote
      ? [cleanedNote, ...notes]
      : notes.map((n) => (n.id === cleanedNote.id ? cleanedNote : n));

    onSaveNotes(nextNotes);
    setEditingNote(null);
    setIsCreatingNote(false);
    showToast('success', isCreatingNote ? 'تم نشر ملاحظة الأستاذة بنجاح.' : 'تم تحديث الملاحظة.');
  };

  const handleTogglePinNote = (noteId: string) => {
    const next = notes.map((n) => (n.id === noteId ? { ...n, pinned: !n.pinned } : n));
    onSaveNotes(next);
  };

  const handleDeleteNote = (noteId: string) => {
    onSaveNotes(notes.filter((n) => n.id !== noteId));
    showToast('success', 'تم حذف الملاحظة.');
  };

  // --- JSON Export / Import ---
  const handleExportJson = () => {
    const jsonString = buildBackupJson(lessons, notes);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `svt-maroc-curriculum-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('success', 'تم تصدير النسخة الاحتياطية للمنهاج بصيغة JSON.');
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseBackupJson(content);
      if (!parsed.ok) {
        showToast('error', parsed.error);
        return;
      }
      onSaveLessons(parsed.lessons);
      onSaveNotes(parsed.notes);
      showToast(
        'success',
        `تم استيراد ${parsed.lessons.length} درس و ${parsed.notes.length} ملاحظة بنجاح.`
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleUpdatePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newPin.trim();
    if (cleaned.length < 4) {
      showToast('error', 'يجب أن يتكون رمز الدخول الجديد من 4 أرقام أو أحرف على الأقل.');
      return;
    }
    if (cleaned !== confirmPin.trim()) {
      showToast('error', 'الرمز الجديد وتأكيده غير متطابقين.');
      return;
    }
    onUpdatePin(cleaned);
    setNewPin('');
    setConfirmPin('');
    showToast('success', 'تم تحديث رمز دخول الأستاذة وحفظه بنجاح.');
  };

  const filteredLessons = lessons.filter(
    (l) => levelFilter === 'all' || l.level === levelFilter
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="لوحة تحكم الأستاذة"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-5xl max-h-[92vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div>
                <h2 className="font-display font-bold text-lg sm:text-xl">
                  لوحة تحكم الأستاذة — إدارة المنهاج والمحتوى
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  جميع التعديلات تُحفظ تلقائياً في المتصفح وتظهر فوراً في واجهة التلميذ.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onLockTeacherMode}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 border border-amber-400/30 text-amber-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>قفل وضع الأستاذة</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="إغلاق اللوحة"
                  className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="px-5 sm:px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto shrink-0">
              {(
                [
                  { id: 'lessons', label: 'الدروس وروابط الفيديو', icon: BookOpen },
                  { id: 'exercises', label: 'التمارين والحلول', icon: FileCheck2 },
                  { id: 'notes', label: 'ملاحظات وتوجيهات الأستاذة', icon: Megaphone },
                  { id: 'backup', label: 'النسخ الاحتياطي والرمز السري', icon: Database },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setFeedback(null);
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Feedback Banner */}
            {feedback && (
              <div
                className={`px-6 py-2.5 text-xs font-semibold flex items-center justify-between gap-2 shrink-0 border-b ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : 'bg-red-50 text-red-900 border-red-200'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {feedback.type === 'success' ? (
                    <Check className="w-4 h-4 text-emerald-700" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600" />
                  )}
                  <span>{feedback.text}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  className="text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Main Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {/* ============================================================
                  TAB 1: LESSONS & VIDEO URLS
                 ============================================================ */}
              {activeTab === 'lessons' && (
                <div className="space-y-6">
                  {editingLesson ? (
                    <form onSubmit={handleSaveLessonForm} className="space-y-6">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <h3 className="font-display font-bold text-lg text-slate-900">
                          {isCreatingLesson ? 'إضافة درس جديد' : `تعديل الدرس: ${editingLesson.titleAr}`}
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingLesson(null);
                            setIsCreatingLesson(false);
                          }}
                          className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                        >
                          العودة إلى قائمة الدروس
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            المستوى الدراسي
                          </label>
                          <select
                            value={editingLesson.level}
                            onChange={(e) =>
                              setEditingLesson({
                                ...editingLesson,
                                level: e.target.value as LevelId,
                              })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                          >
                            {LEVELS_META.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.titleAr}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            المسلك (SVT / PC)
                          </label>
                          <select
                            value={editingLesson.track}
                            onChange={(e) =>
                              setEditingLesson({
                                ...editingLesson,
                                track: e.target.value as TrackId,
                              })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                          >
                            <option value="ALL">مشترك (SVT &amp; PC)</option>
                            <option value="SVT">مسلك SVT فقط</option>
                            <option value="PC">مسلك PC فقط</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            المجال العلمي
                          </label>
                          <select
                            value={editingLesson.unitTheme}
                            onChange={(e) =>
                              setEditingLesson({
                                ...editingLesson,
                                unitTheme: e.target.value as UnitTheme,
                              })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                          >
                            <option value="geology">جيولوجيا (Géologie)</option>
                            <option value="biology">بيولوجيا ووراثة (Biologie)</option>
                            <option value="ecology">بيئة وتلوث (Écologie)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            عنوان الدرس بالعربية *
                          </label>
                          <input
                            type="text"
                            required
                            value={editingLesson.titleAr}
                            onChange={(e) =>
                              setEditingLesson({ ...editingLesson, titleAr: e.target.value })
                            }
                            placeholder="مثال: المبادئ الاستراتغرافية والتأريخ النسبي"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Titre du cours en français (BIOF) *
                          </label>
                          <input
                            type="text"
                            required
                            dir="ltr"
                            value={editingLesson.titleFr}
                            onChange={(e) =>
                              setEditingLesson({ ...editingLesson, titleFr: e.target.value })
                            }
                            placeholder="Ex: Les principes stratigraphiques"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            اسم الوحدة بالعربية
                          </label>
                          <input
                            type="text"
                            value={editingLesson.unitTitleAr}
                            onChange={(e) =>
                              setEditingLesson({ ...editingLesson, unitTitleAr: e.target.value })
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Nom de l&apos;unité en français
                          </label>
                          <input
                            type="text"
                            dir="ltr"
                            value={editingLesson.unitTitleFr}
                            onChange={(e) =>
                              setEditingLesson({ ...editingLesson, unitTitleFr: e.target.value })
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            رابط فيديو الدرس (YouTube أو رابط MP4 مباشر)
                          </label>
                          <input
                            type="url"
                            dir="ltr"
                            value={editingLesson.videoUrl}
                            onChange={(e) =>
                              setEditingLesson({ ...editingLesson, videoUrl: e.target.value })
                            }
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            المدة التقريبية (بالدقائق)
                          </label>
                          <input
                            type="number"
                            min={5}
                            max={180}
                            value={editingLesson.durationMinutes}
                            onChange={(e) =>
                              setEditingLesson({
                                ...editingLesson,
                                durationMinutes: Number(e.target.value) || 30,
                              })
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          ملخص تقديمي للدرس
                        </label>
                        <textarea
                          rows={2}
                          value={editingLesson.summaryAr}
                          onChange={(e) =>
                            setEditingLesson({ ...editingLesson, summaryAr: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                        />
                      </div>

                      {/* Sections Editor */}
                      <div className="space-y-3 border-t border-slate-200 pt-4">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-slate-900">محاور وشرح الدرس</h4>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingLesson({
                                ...editingLesson,
                                sections: [
                                  ...editingLesson.sections,
                                  {
                                    headingAr: '',
                                    headingFr: '',
                                    bodyAr: '',
                                    keyPoints: [''],
                                  },
                                ],
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>إضافة محور</span>
                          </button>
                        </div>

                        {editingLesson.sections.map((sec: LessonSection, idx: number) => (
                          <div
                            key={idx}
                            className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-600">
                                المحور {idx + 1}
                              </span>
                              {editingLesson.sections.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingLesson({
                                      ...editingLesson,
                                      sections: editingLesson.sections.filter((_, i) => i !== idx),
                                    })
                                  }
                                  className="text-xs text-red-600 hover:text-red-700 cursor-pointer"
                                >
                                  حذف المحور
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <input
                                type="text"
                                value={sec.headingAr}
                                onChange={(e) => {
                                  const nextSec = [...editingLesson.sections];
                                  nextSec[idx] = { ...sec, headingAr: e.target.value };
                                  setEditingLesson({ ...editingLesson, sections: nextSec });
                                }}
                                placeholder="عنوان المحور بالعربية"
                                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                              />
                              <input
                                type="text"
                                dir="ltr"
                                value={sec.headingFr}
                                onChange={(e) => {
                                  const nextSec = [...editingLesson.sections];
                                  nextSec[idx] = { ...sec, headingFr: e.target.value };
                                  setEditingLesson({ ...editingLesson, sections: nextSec });
                                }}
                                placeholder="Titre de l'axe en français"
                                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                              />
                            </div>

                            <textarea
                              rows={2}
                              value={sec.bodyAr}
                              onChange={(e) => {
                                const nextSec = [...editingLesson.sections];
                                nextSec[idx] = { ...sec, bodyAr: e.target.value };
                                setEditingLesson({ ...editingLesson, sections: nextSec });
                              }}
                              placeholder="شرح مبسط للمحور..."
                              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                            />

                            <div>
                              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                النقط الأساسية (كل نقطة في سطر منفصل)
                              </label>
                              <textarea
                                rows={3}
                                value={sec.keyPoints.join('\n')}
                                onChange={(e) => {
                                  const nextSec = [...editingLesson.sections];
                                  nextSec[idx] = {
                                    ...sec,
                                    keyPoints: e.target.value.split('\n'),
                                  };
                                  setEditingLesson({ ...editingLesson, sections: nextSec });
                                }}
                                placeholder="اكتب كل نقطة علمية في سطر..."
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Glossary Editor */}
                      <div className="space-y-3 border-t border-slate-200 pt-4">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-slate-900">
                            قاموس المصطلحات (BIOF)
                          </h4>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingLesson({
                                ...editingLesson,
                                glossary: [
                                  ...editingLesson.glossary,
                                  { fr: '', ar: '', definitionAr: '' },
                                ],
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>إضافة مصطلح</span>
                          </button>
                        </div>

                        {editingLesson.glossary.map((term: GlossaryItem, idx: number) => (
                          <div
                            key={idx}
                            className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1.5fr_auto] gap-2 items-center"
                          >
                            <input
                              type="text"
                              dir="ltr"
                              value={term.fr}
                              onChange={(e) => {
                                const nextG = [...editingLesson.glossary];
                                nextG[idx] = { ...term, fr: e.target.value };
                                setEditingLesson({ ...editingLesson, glossary: nextG });
                              }}
                              placeholder="Terme français"
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                            />
                            <input
                              type="text"
                              value={term.ar}
                              onChange={(e) => {
                                const nextG = [...editingLesson.glossary];
                                nextG[idx] = { ...term, ar: e.target.value };
                                setEditingLesson({ ...editingLesson, glossary: nextG });
                              }}
                              placeholder="المقابل بالعربية"
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                            />
                            <input
                              type="text"
                              value={term.definitionAr}
                              onChange={(e) => {
                                const nextG = [...editingLesson.glossary];
                                nextG[idx] = { ...term, definitionAr: e.target.value };
                                setEditingLesson({ ...editingLesson, glossary: nextG });
                              }}
                              placeholder="تعريف مختصر بالعربية"
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setEditingLesson({
                                  ...editingLesson,
                                  glossary: editingLesson.glossary.filter((_, i) => i !== idx),
                                })
                              }
                              aria-label="حذف المصطلح"
                              className="p-2 rounded-lg text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Did You Know Editor */}
                      <div className="space-y-3 border-t border-slate-200 pt-4">
                        <h4 className="text-sm font-bold text-slate-900">
                          بطاقة &quot;فكرة علمية / هل تعلم؟&quot;
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={editingLesson.didYouKnow.titleAr}
                            onChange={(e) =>
                              setEditingLesson({
                                ...editingLesson,
                                didYouKnow: {
                                  ...editingLesson.didYouKnow,
                                  titleAr: e.target.value,
                                },
                              })
                            }
                            placeholder="عنوان الفكرة العلمية"
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                          <input
                            type="text"
                            value={editingLesson.didYouKnow.moroccanContext ?? ''}
                            onChange={(e) =>
                              setEditingLesson({
                                ...editingLesson,
                                didYouKnow: {
                                  ...editingLesson.didYouKnow,
                                  moroccanContext: e.target.value,
                                },
                              })
                            }
                            placeholder="مثال مغربي (اختياري، مثل: حوض أولاد عبدون)"
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={editingLesson.didYouKnow.contentAr}
                          onChange={(e) =>
                            setEditingLesson({
                              ...editingLesson,
                              didYouKnow: {
                                ...editingLesson.didYouKnow,
                                contentAr: e.target.value,
                              },
                            })
                          }
                          placeholder="محتوى المعلومة التحفيزية..."
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingLesson(null);
                            setIsCreatingLesson(false);
                          }}
                          className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium cursor-pointer"
                        >
                          إلغاء
                        </button>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                        >
                          <Save className="w-4 h-4" />
                          <span>حفظ الدرس</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
                          {(
                            [
                              { id: 'all', label: 'جميع المستويات' },
                              { id: 'tc', label: 'الجذع المشترك' },
                              { id: '1bac', label: 'الأولى باك' },
                              { id: '2bac', label: 'الثانية باك' },
                            ] as const
                          ).map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setLevelFilter(item.id)}
                              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                                levelFilter === item.id
                                  ? 'bg-white text-slate-900 shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingLesson(
                              createEmptyLesson(levelFilter === 'all' ? '1bac' : levelFilter)
                            );
                            setIsCreatingLesson(true);
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>إضافة درس جديد</span>
                        </button>
                      </div>

                      <div className="space-y-4">
                        {filteredLessons.map((lesson) => {
                          const draftUrl = videoDrafts[lesson.id] ?? lesson.videoUrl;
                          const isHighlighted = highlightedVideoLessonId === lesson.id;
                          const levelShort =
                            LEVELS_META.find((m) => m.id === lesson.level)?.shortAr ?? lesson.level;

                          return (
                            <div
                              key={lesson.id}
                              className={`rounded-xl border p-4 space-y-3 transition-colors ${
                                isHighlighted
                                  ? 'border-amber-400 bg-amber-50/40'
                                  : 'border-slate-200 bg-white'
                              }`}
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                                    <span className="font-semibold text-slate-700">{levelShort}</span>
                                    <span aria-hidden="true">·</span>
                                    <span>
                                      {lesson.track === 'ALL'
                                        ? 'SVT & PC'
                                        : `مسلك ${lesson.track}`}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{lesson.unitTitleAr}</span>
                                    <span aria-hidden="true">·</span>
                                    <span
                                      className={
                                        lesson.videoUrl
                                          ? 'text-emerald-700 font-semibold'
                                          : 'text-amber-700 font-medium'
                                      }
                                    >
                                      {lesson.videoUrl ? 'فيديو مضاف' : 'بدون رابط فيديو'}
                                    </span>
                                  </div>
                                  <h4 className="font-display font-bold text-base text-slate-900">
                                    {lesson.titleAr}
                                  </h4>
                                  <p dir="ltr" className="text-xs text-slate-500 text-right">
                                    {lesson.titleFr}
                                  </p>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingLesson(JSON.parse(JSON.stringify(lesson)));
                                      setIsCreatingLesson(false);
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    <span>تعديل شامل</span>
                                  </button>

                                  {pendingDeleteLessonId === lesson.id ? (
                                    <div className="inline-flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteLesson(lesson.id)}
                                        className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                                      >
                                        تأكيد
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setPendingDeleteLessonId(null)}
                                        className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs cursor-pointer"
                                      >
                                        إلغاء
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setPendingDeleteLessonId(lesson.id)}
                                      className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 cursor-pointer"
                                      aria-label="حذف الدرس"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Inline Quick Video URL Bar */}
                              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-slate-100">
                                <div className="flex items-center gap-2 flex-1">
                                  <Video className="w-4 h-4 text-slate-400 shrink-0" />
                                  <input
                                    type="url"
                                    dir="ltr"
                                    value={draftUrl}
                                    onChange={(e) =>
                                      setVideoDrafts((prev) => ({
                                        ...prev,
                                        [lesson.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="الصق رابط YouTube أو رابط فيديو مباشر (https://...)"
                                    className="flex-1 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:border-emerald-600 focus:outline-none"
                                  />
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleSaveVideoUrl(lesson.id, draftUrl)}
                                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                                  >
                                    حفظ الرابط
                                  </button>
                                  {lesson.videoUrl && (
                                    <button
                                      type="button"
                                      onClick={() => handleSaveVideoUrl(lesson.id, '')}
                                      className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-medium cursor-pointer"
                                    >
                                      إزالة
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* ============================================================
                  TAB 2: EXERCISES & SOLUTIONS
                 ============================================================ */}
              {activeTab === 'exercises' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="flex-1 min-w-[260px]">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        اختر الدرس لإدارة تمارينه
                      </label>
                      <select
                        value={selectedExerciseLessonId}
                        onChange={(e) => {
                          setSelectedExerciseLessonId(e.target.value);
                          setEditingExercise(null);
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                      >
                        {lessons.map((l) => (
                          <option key={l.id} value={l.id}>
                            {LEVELS_META.find((m) => m.id === l.level)?.shortAr} — {l.titleAr} (
                            {l.exercises.length} تمارين)
                          </option>
                        ))}
                      </select>
                    </div>

                    {!editingExercise && activeExerciseLesson && (
                      <button
                        type="button"
                        onClick={() => openExerciseForm()}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>إضافة تمرين جديد</span>
                      </button>
                    )}
                  </div>

                  {editingExercise ? (
                    <form
                      onSubmit={handleSaveExerciseForm}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 space-y-4"
                    >
                      <h4 className="font-display font-bold text-base text-slate-900">
                        {isCreatingExercise ? 'إضافة تمرين جديد مع التصحيح' : 'تعديل التمرين'}
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            عنوان التمرين *
                          </label>
                          <input
                            type="text"
                            required
                            value={editingExercise.titleAr}
                            onChange={(e) =>
                              setEditingExercise({ ...editingExercise, titleAr: e.target.value })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            نوع التمرين
                          </label>
                          <select
                            value={editingExercise.type}
                            onChange={(e) =>
                              setEditingExercise({
                                ...editingExercise,
                                type: e.target.value as ExerciseItem['type'],
                              })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          >
                            <option value="تطبيقي">تطبيقي</option>
                            <option value="جهوي">جهوي</option>
                            <option value="وطني">وطني</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          نص التمرين والسؤال *
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={editingExercise.questionAr}
                          onChange={(e) =>
                            setEditingExercise({ ...editingExercise, questionAr: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            المصطلحات الفرنسية المفتاحية (مفصولة بفاصلة)
                          </label>
                          <input
                            type="text"
                            dir="ltr"
                            value={exerciseKeywordsText}
                            onChange={(e) => setExerciseKeywordsText(e.target.value)}
                            placeholder="Superposition, Recoupement, Fossile"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            تلميح للمساعدة (Hint)
                          </label>
                          <input
                            type="text"
                            value={editingExercise.hintAr}
                            onChange={(e) =>
                              setEditingExercise({ ...editingExercise, hintAr: e.target.value })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          خطوات التصحيح المفصل (كل خطوة في سطر)
                        </label>
                        <textarea
                          rows={4}
                          value={exerciseStepsText}
                          onChange={(e) => setExerciseStepsText(e.target.value)}
                          placeholder="الخطوة الأولى...&#10;الخطوة الثانية..."
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          الخلاصة / الجواب النهائي
                        </label>
                        <input
                          type="text"
                          value={editingExercise.finalAnswerAr}
                          onChange={(e) =>
                            setEditingExercise({
                              ...editingExercise,
                              finalAnswerAr: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingExercise(null)}
                          className="px-4 py-2 rounded-lg border border-slate-300 text-sm cursor-pointer"
                        >
                          إلغاء
                        </button>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                        >
                          <Save className="w-4 h-4" />
                          <span>حفظ التمرين</span>
                        </button>
                      </div>
                    </form>
                  ) : activeExerciseLesson ? (
                    <div className="space-y-3">
                      {activeExerciseLesson.exercises.length === 0 ? (
                        <div className="rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                          لا توجد تمارين في هذا الدرس بعد. اضغط على &quot;إضافة تمرين جديد&quot;.
                        </div>
                      ) : (
                        activeExerciseLesson.exercises.map((ex) => (
                          <div
                            key={ex.id}
                            className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-start justify-between gap-3"
                          >
                            <div className="space-y-1 max-w-2xl">
                              <div className="text-xs font-semibold text-emerald-800">
                                تمرين {ex.type}
                              </div>
                              <h4 className="font-display font-bold text-base text-slate-900">
                                {ex.titleAr}
                              </h4>
                              <p className="text-sm text-slate-600 line-clamp-2">{ex.questionAr}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openExerciseForm(ex)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>تعديل</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteExercise(activeExerciseLesson.id, ex.id)}
                                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 cursor-pointer"
                                aria-label="حذف التمرين"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  ) : null}
                </div>
              )}

              {/* ============================================================
                  TAB 3: TEACHER NOTES & REMINDERS
                 ============================================================ */}
              {activeTab === 'notes' && (
                <div className="space-y-6">
                  {editingNote ? (
                    <form
                      onSubmit={handleSaveNoteForm}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 space-y-4"
                    >
                      <h4 className="font-display font-bold text-base text-slate-900">
                        {isCreatingNote ? 'نشر ملاحظة أو توجيه جديد' : 'تعديل الملاحظة'}
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            التصنيف
                          </label>
                          <select
                            value={editingNote.category}
                            onChange={(e) =>
                              setEditingNote({
                                ...editingNote,
                                category: e.target.value as TeacherNote['category'],
                              })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          >
                            <option value="توجيه منهجي">توجيه منهجي</option>
                            <option value="تذكير بالامتحان">تذكير بالامتحان</option>
                            <option value="نصيحة دراسية">نصيحة دراسية</option>
                            <option value="مستجدات القسم">مستجدات القسم</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            المستوى المستهدف
                          </label>
                          <select
                            value={editingNote.level}
                            onChange={(e) =>
                              setEditingNote({
                                ...editingNote,
                                level: e.target.value as LevelId | 'all',
                              })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          >
                            <option value="all">جميع المستويات</option>
                            {LEVELS_META.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.titleAr}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            المسلك
                          </label>
                          <select
                            value={editingNote.track}
                            onChange={(e) =>
                              setEditingNote({
                                ...editingNote,
                                track: e.target.value as TrackId,
                              })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          >
                            <option value="ALL">الكل (SVT &amp; PC)</option>
                            <option value="SVT">مسلك SVT</option>
                            <option value="PC">مسلك PC</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          عنوان الملاحظة *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingNote.titleAr}
                          onChange={(e) =>
                            setEditingNote({ ...editingNote, titleAr: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          نص التوجيه أو التذكير *
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={editingNote.contentAr}
                          onChange={(e) =>
                            setEditingNote({ ...editingNote, contentAr: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>

                      <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingNote.pinned}
                          onChange={(e) =>
                            setEditingNote({ ...editingNote, pinned: e.target.checked })
                          }
                          className="w-4 h-4 accent-emerald-700"
                        />
                        <span>تثبيت الملاحظة في أعلى قائمة التوجيهات</span>
                      </label>

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingNote(null)}
                          className="px-4 py-2 rounded-lg border border-slate-300 text-sm cursor-pointer"
                        >
                          إلغاء
                        </button>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                        >
                          <Save className="w-4 h-4" />
                          <span>نشر الملاحظة</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-600">
                          أضيفي تذكيرات للفروض أو نصائح منهجية وثبتي الأهم منها في الأعلى.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNote(createEmptyNote());
                            setIsCreatingNote(true);
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>ملاحظة جديدة</span>
                        </button>
                      </div>

                      <div className="space-y-3">
                        {notes.map((note) => (
                          <div
                            key={note.id}
                            className={`rounded-xl border p-4 flex flex-wrap items-start justify-between gap-3 ${
                              note.pinned
                                ? 'border-amber-300 bg-amber-50/40'
                                : 'border-slate-200 bg-white'
                            }`}
                          >
                            <div className="space-y-1 max-w-2xl">
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="font-semibold text-slate-700">
                                  {note.category}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono">{note.createdAt}</span>
                                {note.pinned && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-amber-800 font-semibold">مثبتة</span>
                                  </>
                                )}
                              </div>
                              <h4 className="font-display font-bold text-base text-slate-900">
                                {note.titleAr}
                              </h4>
                              <p className="text-sm text-slate-600">{note.contentAr}</p>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleTogglePinNote(note.id)}
                                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                                  note.pinned
                                    ? 'bg-amber-100 border-amber-300 text-amber-900'
                                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                              >
                                <Pin className="w-3.5 h-3.5" />
                                <span>{note.pinned ? 'إلغاء التثبيت' : 'تثبيت'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingNote({ ...note });
                                  setIsCreatingNote(false);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>تعديل</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteNote(note.id)}
                                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 cursor-pointer"
                                aria-label="حذف الملاحظة"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* ============================================================
                  TAB 4: JSON BACKUP & TEACHER PIN SETTINGS
                 ============================================================ */}
              {activeTab === 'backup' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Export & Import JSON */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                    <div>
                      <h3 className="font-display font-bold text-base text-slate-900">
                        تصدير واستيراد المنهاج (JSON)
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        احتفظي بنسخة احتياطية من جميع الدروس، روابط الفيديو، التمارين، والملاحظات لنقلها إلى جهاز آخر أو استرجاعها في أي وقت.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={handleExportJson}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>تصدير نسخة احتياطية JSON</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>استيراد ملف JSON</span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".json,application/json"
                        onChange={handleImportFileChange}
                        className="hidden"
                      />
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      {!confirmReset ? (
                        <button
                          type="button"
                          onClick={() => setConfirmReset(true)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-800 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>استعادة المنهاج والملاحظات الافتراضية</span>
                        </button>
                      ) : (
                        <div className="rounded-lg bg-red-50 border border-red-200 p-3 space-y-2">
                          <p className="text-xs text-red-900 font-medium">
                            هل أنتِ متأكدة من استعادة المحتوى الافتراضي؟ سيؤدي ذلك إلى استبدال التعديلات الحالية.
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onResetDefaults();
                                setConfirmReset(false);
                                showToast('success', 'تمت استعادة المنهاج الافتراضي بنجاح.');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              نعم، استعادة الافتراضي
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmReset(false)}
                              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Change Teacher PIN */}
                  <form
                    onSubmit={handleUpdatePinSubmit}
                    className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
                  >
                    <div className="flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-emerald-700" />
                      <h3 className="font-display font-bold text-base text-slate-900">
                        تغيير الرمز السري للأستاذة (PIN)
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      يمكنكِ تخصيص رمز دخول خاص بك لحماية لوحة التحكم في هذا المتصفح.
                    </p>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          الرمز الجديد (4 أرقام أو أكثر)
                        </label>
                        <input
                          type="password"
                          dir="ltr"
                          value={newPin}
                          onChange={(e) => setNewPin(e.target.value)}
                          placeholder="••••"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          تأكيد الرمز الجديد
                        </label>
                        <input
                          type="password"
                          dir="ltr"
                          value={confirmPin}
                          onChange={(e) => setConfirmPin(e.target.value)}
                          placeholder="••••"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>تحديث رمز الدخول</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
