'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Search,
  CheckCircle2,
  Circle,
  Play,
  Lock,
  ShieldCheck,
  Microscope,
  Plus,
  BookOpen,
} from 'lucide-react';
import {
  INITIAL_CURRICULUM,
  INITIAL_TEACHER_NOTES,
  LEVELS_META,
  type Lesson,
  type LevelId,
  type TeacherNote,
  type TrackId,
} from '@/src/data/svtCurriculum';
import {
  computeMasteryBadges,
  DEFAULT_STUDENT_PROGRESS,
  getStoredTeacherPin,
  loadCurriculum,
  loadStudentProgress,
  loadTeacherNotes,
  recordStudyActivity,
  saveCurriculum,
  saveStudentProgress,
  saveTeacherNotes,
  setStoredTeacherPin,
  type StudentProgress,
} from '@/lib/svtStorage';
import { DEFAULT_TEACHER_PIN, TEACHER_PROFILE } from '@/lib/teacherConfig';
import TopNavbar from './TopNavbar';
import HeroSection from './HeroSection';
import LessonDetailView from './LessonDetailView';
import TeacherNotesSection from './TeacherNotesSection';
import ProgressBadgesSection from './ProgressBadgesSection';
import AiTutorDrawer from './AiTutorDrawer';
import TeacherPinModal from './TeacherPinModal';
import TeacherDashboardModal, { type TeacherTab } from './TeacherDashboardModal';

import unitGeologyImg from '@/src/assets/images/unit_geodynamics_strata_1796335869724.jpg';
import unitBiologyImg from '@/src/assets/images/unit_genetics_cell_1796335870598.jpg';
import unitEcologyImg from '@/src/assets/images/unit_ecology_atlas_1796335871093.jpg';

export default function SvtAcademyApp() {
  // Persisted curriculum, notes, progress, and PIN
  const [lessons, setLessons] = useState<Lesson[]>(INITIAL_CURRICULUM);
  const [notes, setNotes] = useState<TeacherNote[]>(INITIAL_TEACHER_NOTES);
  const [progress, setProgress] = useState<StudentProgress>(DEFAULT_STUDENT_PROGRESS);
  const [teacherPin, setTeacherPin] = useState<string>(DEFAULT_TEACHER_PIN);
  const hydratedRef = useRef(false);

  // Navigation & filter state (Default to 1BAC to immediately showcase Unité 1 Géodynamique externe + Stratigraphie + Carte géologique)
  const [selectedLevel, setSelectedLevel] = useState<LevelId>('1bac');
  const [selectedTrack, setSelectedTrack] = useState<TrackId>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLessonId, setActiveLessonId] = useState<string>('1bac-geo-1');

  // Strict Role Separation: Student Mode is ALWAYS the default
  const [isTeacherMode, setIsTeacherMode] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [dashboardTab, setDashboardTab] = useState<TeacherTab>('lessons');
  const [dashboardFocusLessonId, setDashboardFocusLessonId] = useState<string | null>(null);
  const [dashboardEditMode, setDashboardEditMode] = useState<
    'none' | 'edit-lesson' | 'edit-video' | 'add-exercise'
  >('none');

  const [dashboardSessionKey, setDashboardSessionKey] = useState(0);

  // AI Tutor Drawer state
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);

  // Load persisted data from localStorage once on mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const storedLessons = loadCurriculum();
      const storedNotes = loadTeacherNotes();
      const storedProgress = recordStudyActivity(loadStudentProgress());
      const storedPin = getStoredTeacherPin();

      setLessons(storedLessons);
      setNotes(storedNotes);
      setProgress(storedProgress);
      setTeacherPin(storedPin);
      saveStudentProgress(storedProgress);
      hydratedRef.current = true;
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Persist curriculum & notes updates cleanly
  const handleSaveLessons = (nextLessons: Lesson[]) => {
    setLessons(nextLessons);
    saveCurriculum(nextLessons);
  };

  const handleSaveNotes = (nextNotes: TeacherNote[]) => {
    setNotes(nextNotes);
    saveTeacherNotes(nextNotes);
  };

  const handleResetDefaults = () => {
    setLessons(INITIAL_CURRICULUM);
    setNotes(INITIAL_TEACHER_NOTES);
    saveCurriculum(INITIAL_CURRICULUM);
    saveTeacherNotes(INITIAL_TEACHER_NOTES);
  };

  const handleUpdatePin = (newPin: string) => {
    setTeacherPin(newPin);
    setStoredTeacherPin(newPin);
  };

  // Filtered lessons for active level, track, and search query
  const visibleLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return lessons
      .filter((lesson) => {
        if (lesson.level !== selectedLevel) return false;
        if (selectedTrack !== 'ALL' && lesson.track !== 'ALL' && lesson.track !== selectedTrack) {
          return false;
        }
        if (!q) return true;
        const inTitle =
          lesson.titleAr.toLowerCase().includes(q) ||
          lesson.titleFr.toLowerCase().includes(q) ||
          lesson.unitTitleAr.toLowerCase().includes(q) ||
          lesson.unitTitleFr.toLowerCase().includes(q);
        const inGlossary = lesson.glossary.some(
          (g) => g.fr.toLowerCase().includes(q) || g.ar.toLowerCase().includes(q)
        );
        return inTitle || inGlossary;
      })
      .sort((a, b) => a.order - b.order);
  }, [lessons, selectedLevel, selectedTrack, searchQuery]);

  // Group visible lessons by Unit
  const groupedUnits = useMemo(() => {
    const map = new Map<
      string,
      {
        unitId: string;
        unitTitleAr: string;
        unitTitleFr: string;
        lessons: Lesson[];
      }
    >();

    for (const lesson of visibleLessons) {
      const key = lesson.unitTitleAr;
      const existing = map.get(key);
      if (existing) {
        existing.lessons.push(lesson);
      } else {
        map.set(key, {
          unitId: lesson.unitId,
          unitTitleAr: lesson.unitTitleAr,
          unitTitleFr: lesson.unitTitleFr,
          lessons: [lesson],
        });
      }
    }
    return Array.from(map.values());
  }, [visibleLessons]);

  // Ensure active lesson always points to a valid visible lesson
  const activeLesson = useMemo(() => {
    return (
      visibleLessons.find((l) => l.id === activeLessonId) ??
      visibleLessons[0] ??
      null
    );
  }, [visibleLessons, activeLessonId]);

  const activeLevelMeta =
    LEVELS_META.find((m) => m.id === selectedLevel) ?? LEVELS_META[1];

  const totalExercises = useMemo(
    () => lessons.reduce((acc, l) => acc + l.exercises.length, 0),
    [lessons]
  );

  const badges = useMemo(
    () => computeMasteryBadges(lessons, progress),
    [lessons, progress]
  );
  const earnedBadgesCount = badges.filter((b) => b.earned).length;

  // Student Progress handlers
  const handleToggleLessonComplete = (lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      const completedLessonIds = exists
        ? prev.completedLessonIds.filter((id) => id !== lessonId)
        : [...prev.completedLessonIds, lessonId];
      const next = recordStudyActivity({ ...prev, completedLessonIds });
      if (hydratedRef.current) saveStudentProgress(next);
      return next;
    });
  };

  const handleToggleExerciseComplete = (exerciseId: string) => {
    setProgress((prev) => {
      const exists = prev.completedExerciseIds.includes(exerciseId);
      const completedExerciseIds = exists
        ? prev.completedExerciseIds.filter((id) => id !== exerciseId)
        : [...prev.completedExerciseIds, exerciseId];
      const next = recordStudyActivity({ ...prev, completedExerciseIds });
      if (hydratedRef.current) saveStudentProgress(next);
      return next;
    });
  };

  // Teacher Access Flow
  const handleOpenTeacherAccess = () => {
    if (isTeacherMode) {
      setDashboardTab('lessons');
      setDashboardFocusLessonId(null);
      setDashboardEditMode('none');
      setDashboardSessionKey((k) => k + 1);
      setDashboardOpen(true);
    } else {
      setPinModalOpen(true);
    }
  };

  const openDashboardWithAction = (
    tab: TeacherTab,
    lessonId: string | null = null,
    editMode: 'none' | 'edit-lesson' | 'edit-video' | 'add-exercise' = 'none'
  ) => {
    if (!isTeacherMode) return;
    setDashboardTab(tab);
    setDashboardFocusLessonId(lessonId);
    setDashboardEditMode(editMode);
    setDashboardSessionKey((k) => k + 1);
    setDashboardOpen(true);
  };

  const handleTeacherDeleteLesson = (lessonId: string) => {
    if (!isTeacherMode) return;
    const next = lessons.filter((l) => l.id !== lessonId);
    handleSaveLessons(next);
  };

  const handleAskAiPrompt = useCallback((prompt: string) => {
    setPendingAiPrompt(prompt);
    setAiDrawerOpen(true);
  }, []);

  const handleClearPendingPrompt = useCallback(() => {
    setPendingAiPrompt(null);
  }, []);

  const scrollToCurriculum = () => {
    const el = document.getElementById('curriculum');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeTrackLabel =
    selectedTrack === 'SVT'
      ? 'مسلك علوم الحياة والأرض (SVT)'
      : selectedTrack === 'PC'
        ? 'مسلك العلوم الفيزيائية (PC)'
        : 'مسلكا SVT و PC';

  const sidebarUnitBanner =
    activeLesson?.unitTheme === 'geology'
      ? unitGeologyImg
      : activeLesson?.unitTheme === 'ecology'
        ? unitEcologyImg
        : unitBiologyImg;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8] text-slate-900">
      <TopNavbar
        isTeacherMode={isTeacherMode}
        onOpenAiTutor={() => setAiDrawerOpen(true)}
        onOpenTeacherAccess={handleOpenTeacherAccess}
      />

      {/* Active Teacher Session Banner (ONLY visible when Teacher Mode is unlocked) */}
      {isTeacherMode && (
        <div className="bg-amber-950 text-amber-100 border-b border-amber-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2 font-medium">
              <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
              <span>
                وضع الأستاذة نشط حالياً — يمكنك إضافة وتعديل الدروس وروابط الفيديو والتمارين والملاحظات.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openDashboardWithAction('lessons', null, 'none')}
                className="px-3 py-1 rounded-md bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                فتح لوحة التحكم
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsTeacherMode(false);
                  setDashboardOpen(false);
                }}
                className="px-3 py-1 rounded-md bg-white/10 hover:bg-white/20 text-amber-100 font-medium text-xs transition-colors cursor-pointer"
              >
                العودة لوضع التلميذ
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* Hero & Student Progress Strip */}
        <HeroSection
          totalLessons={lessons.length}
          completedLessonsCount={progress.completedLessonIds.length}
          totalExercises={totalExercises}
          completedExercisesCount={progress.completedExerciseIds.length}
          streakDays={progress.streakDays}
          earnedBadgesCount={earnedBadgesCount}
          totalBadgesCount={badges.length}
          onStartLearning={scrollToCurriculum}
          onOpenAiTutor={() => setAiDrawerOpen(true)}
        />

        {/* =================================================================
            CURRICULUM & LESSON WORKSPACE
           ================================================================= */}
        <section
          id="curriculum"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 scroll-mt-16"
        >
          {/* Level Tabs + Track Filter + Search Bar */}
          <div className="space-y-6 mb-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-emerald-800 mb-1">
                  المنهاج المغربي الرسمي · BIOF
                </p>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
                  اختر مستواك ومسلكك الدراسي
                </h2>
              </div>

              {isTeacherMode && (
                <button
                  type="button"
                  onClick={() => openDashboardWithAction('lessons', null, 'none')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>إدارة الدروس وإضافة درس</span>
                </button>
              )}
            </div>

            {/* Level Selector Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {LEVELS_META.map((lvl) => {
                const isSelected = selectedLevel === lvl.id;
                const levelLessons = lessons.filter((l) => l.level === lvl.id);
                const levelDone = levelLessons.filter((l) =>
                  progress.completedLessonIds.includes(l.id)
                ).length;

                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => {
                      setSelectedLevel(lvl.id);
                      if (lvl.id === 'tc') setSelectedTrack('ALL');
                    }}
                    className={`text-right rounded-xl border p-5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-900 hover:border-emerald-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-display font-bold text-base sm:text-lg">
                        {lvl.titleAr}
                      </span>
                      <span
                        className={`font-mono tabular-nums text-xs font-semibold ${
                          isSelected ? 'text-emerald-300' : 'text-emerald-700'
                        }`}
                      >
                        {levelDone}/{levelLessons.length}
                      </span>
                    </div>
                    <p
                      dir="ltr"
                      className={`text-xs text-right mb-2.5 ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {lvl.titleFr}
                    </p>
                    <p
                      className={`text-xs leading-relaxed line-clamp-2 ${
                        isSelected ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {lvl.descriptionAr}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Track Filter & Search Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-slate-500">تصفية المسلك:</span>
                <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                  {(
                    [
                      { id: 'ALL', label: 'جميع الدروس' },
                      { id: 'SVT', label: 'مسلك SVT' },
                      { id: 'PC', label: 'مسلك PC' },
                    ] as const
                  ).map((tr) => {
                    const disabled = selectedLevel === 'tc' && tr.id !== 'ALL';
                    const active = selectedTrack === tr.id;
                    return (
                      <button
                        key={tr.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => setSelectedTrack(tr.id)}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tr.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن درس أو مصطلح فرنسي (مثال: Stratigraphie)..."
                  className="w-full rounded-lg border border-slate-200 bg-white pr-10 pl-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Two-Zone Curriculum Layout: Units Sidebar + Active Lesson Canvas */}
          <div className="grid grid-cols-1 lg:grid-cols-[330px_minmax(0,1fr)] gap-8 items-start">
            {/* Sidebar: Units & Lessons Directory */}
            <aside className="space-y-5 lg:sticky lg:top-24">
              {/* Scientific Visual Context Card */}
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="relative h-32 w-full bg-slate-900">
                  <Image
                    src={sidebarUnitBanner}
                    alt={activeLesson?.unitTitleAr ?? activeLevelMeta.titleAr}
                    fill
                    referrerPolicy="no-referrer"
                    className="object-cover opacity-85"
                    sizes="340px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
                  <div className="absolute bottom-3 right-4 left-4 text-white">
                    <p className="text-[11px] font-medium text-amber-300">
                      {activeLevelMeta.shortAr} · {activeTrackLabel}
                    </p>
                    <p className="font-display font-bold text-sm truncate mt-0.5">
                      {activeLesson?.unitTitleAr ?? activeLevelMeta.titleAr}
                    </p>
                  </div>
                </div>
              </div>

              {/* Units & Lessons List */}
              <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200/80 overflow-hidden">
                {groupedUnits.length === 0 ? (
                  <div className="p-6 text-center space-y-2">
                    <BookOpen className="w-7 h-7 text-slate-300 mx-auto" />
                    <p className="text-sm font-medium text-slate-700">
                      لا توجد دروس مطابقة لبحثك
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedTrack('ALL');
                      }}
                      className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                    >
                      إظهار جميع دروس هذا المستوى
                    </button>
                  </div>
                ) : (
                  groupedUnits.map((unit) => {
                    const unitCompleted = unit.lessons.filter((l) =>
                      progress.completedLessonIds.includes(l.id)
                    ).length;
                    const unitPct = Math.round((unitCompleted / unit.lessons.length) * 100);

                    return (
                      <div key={unit.unitTitleAr} className="p-4 space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display font-bold text-sm text-slate-900">
                              {unit.unitTitleAr}
                            </h3>
                            <span className="font-mono tabular-nums text-[11px] font-semibold text-emerald-700 shrink-0">
                              {unitPct}%
                            </span>
                          </div>
                          <p dir="ltr" className="text-[11px] text-slate-500 text-right">
                            {unit.unitTitleFr}
                          </p>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                              style={{ width: `${unitPct}%` }}
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          {unit.lessons.map((lesson) => {
                            const isCurrent = activeLesson?.id === lesson.id;
                            const isDone = progress.completedLessonIds.includes(lesson.id);

                            return (
                              <button
                                key={lesson.id}
                                type="button"
                                onClick={() => setActiveLessonId(lesson.id)}
                                className={`w-full text-right rounded-lg px-3 py-2.5 transition-colors flex items-start gap-2.5 cursor-pointer ${
                                  isCurrent
                                    ? 'bg-emerald-50 text-emerald-950 border border-emerald-200'
                                    : 'hover:bg-slate-50 text-slate-700 border border-transparent'
                                }`}
                              >
                                <span className="mt-0.5 shrink-0">
                                  {isDone ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                                  ) : (
                                    <Circle className="w-4 h-4 text-slate-300" />
                                  )}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs sm:text-[13px] font-semibold leading-snug">
                                    {lesson.titleAr}
                                  </p>
                                  <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500">
                                    <span className="font-mono tabular-nums">
                                      {lesson.durationMinutes} د
                                    </span>
                                    {lesson.track !== 'ALL' && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="font-semibold text-slate-600">
                                          {lesson.track}
                                        </span>
                                      </>
                                    )}
                                    {lesson.videoUrl && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="inline-flex items-center gap-0.5 text-emerald-700 font-medium">
                                          <Play className="w-2.5 h-2.5" />
                                          <span>فيديو</span>
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Main Active Lesson View */}
            <div className="min-w-0">
              {activeLesson ? (
                <LessonDetailView
                  key={activeLesson.id}
                  lesson={activeLesson}
                  levelLabelAr={activeLevelMeta.titleAr}
                  isCompleted={progress.completedLessonIds.includes(activeLesson.id)}
                  completedExerciseIds={progress.completedExerciseIds}
                  isTeacherMode={isTeacherMode}
                  onToggleLessonComplete={handleToggleLessonComplete}
                  onToggleExerciseComplete={handleToggleExerciseComplete}
                  onAskAiPrompt={handleAskAiPrompt}
                  onTeacherEditLesson={(l) =>
                    openDashboardWithAction('lessons', l.id, 'edit-lesson')
                  }
                  onTeacherEditVideo={(l) =>
                    openDashboardWithAction('lessons', l.id, 'edit-video')
                  }
                  onTeacherAddExercise={(l) =>
                    openDashboardWithAction('exercises', l.id, 'add-exercise')
                  }
                  onTeacherDeleteLesson={handleTeacherDeleteLesson}
                />
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-12 text-center space-y-3">
                  <p className="font-display font-bold text-lg text-slate-800">
                    اختر درساً من القائمة الجانبية لبدء المراجعة
                  </p>
                  <p className="text-sm text-slate-500">
                    أو جرّب تغيير تصفية المسلك للوصول إلى جميع دروس المستوى.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Teacher Notes & Exam Reminders Section */}
        <TeacherNotesSection
          notes={notes}
          selectedLevel={selectedLevel}
          selectedTrack={selectedTrack}
          isTeacherMode={isTeacherMode}
          onOpenNotesManager={() => openDashboardWithAction('notes', null, 'none')}
        />

        {/* Progress per Level & Mastery Badges */}
        <ProgressBadgesSection
          lessons={lessons}
          completedLessonIds={progress.completedLessonIds}
          badges={badges}
          onSelectLevel={(lvl) => {
            setSelectedLevel(lvl);
            if (lvl === 'tc') setSelectedTrack('ALL');
          }}
        />
      </main>

      {/* Clean Editorial Footer with Discreet Teacher Access */}
      <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-white">
              <Microscope className="w-4 h-4 text-emerald-400" />
              <span className="font-display font-bold text-base">
                منصة علوم الحياة والأرض — SVT &amp; PC Maroc
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {TEACHER_PROFILE.displayNameAr} · {TEACHER_PROFILE.departmentFr} ·{' '}
              <span className="font-mono">{TEACHER_PROFILE.academicYear}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <a href="#curriculum" className="hover:text-white transition-colors">
              المنهاج والدروس
            </a>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <a href="#teacher-notes" className="hover:text-white transition-colors">
              توجيهات الأستاذة
            </a>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={handleOpenTeacherAccess}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-amber-300 transition-colors cursor-pointer"
            >
              {isTeacherMode ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-amber-300 font-semibold">لوحة تحكم الأستاذة</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>دخول الأستاذة</span>
                </>
              )}
            </button>
          </div>
        </div>
      </footer>

      {/* Contextual AI Study Assistant Drawer */}
      <AiTutorDrawer
        isOpen={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
        activeLesson={activeLesson}
        levelLabelAr={activeLevelMeta.titleAr}
        trackLabel={activeTrackLabel}
        pendingPrompt={pendingAiPrompt}
        onClearPendingPrompt={handleClearPendingPrompt}
      />

      {/* PIN Authentication Modal */}
      <TeacherPinModal
        isOpen={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        expectedPin={teacherPin}
        onSuccessUnlock={() => {
          setPinModalOpen(false);
          setIsTeacherMode(true);
          setDashboardTab('lessons');
          setDashboardFocusLessonId(null);
          setDashboardEditMode('none');
          setDashboardSessionKey((k) => k + 1);
          setDashboardOpen(true);
        }}
      />

      {/* Protected Teacher Dashboard Modal (ONLY mounted when Teacher Mode is unlocked) */}
      {isTeacherMode && (
        <TeacherDashboardModal
          key={dashboardSessionKey}
          isOpen={dashboardOpen}
          initialTab={dashboardTab}
          initialFocusLessonId={dashboardFocusLessonId}
          initialEditMode={dashboardEditMode}
          onClose={() => setDashboardOpen(false)}
          onLockTeacherMode={() => {
            setDashboardOpen(false);
            setIsTeacherMode(false);
          }}
          lessons={lessons}
          notes={notes}
          onSaveLessons={handleSaveLessons}
          onSaveNotes={handleSaveNotes}
          onResetDefaults={handleResetDefaults}
          onUpdatePin={handleUpdatePin}
        />
      )}
    </div>
  );
}
