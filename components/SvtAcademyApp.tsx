'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import {
  Atom,
  BookOpen,
  Box,
  CheckCircle2,
  Clock,
  FlaskConical,
  Leaf,
  Sparkles,
} from 'lucide-react';
import {
  LEVELS_META,
  SCIENCE_CURRICULUM,
  type Lesson,
  type LevelId,
  type SubjectId,
} from '@/src/data/svtCurriculum';
import {
  createDefaultProfile,
  loadStudentProfile,
  saveStudentProfile,
  touchStudyStreak,
  type StudentProfile,
} from '@/lib/studentProfile';
import { getRankForPoints, REWARDS } from '@/lib/ranks';
import { getSupabaseClient } from '@/lib/supabaseClient';
import TopNavbar, { type ActiveTab } from './TopNavbar';
import HeroSection from './HeroSection';
import LessonDetailView from './LessonDetailView';
import ScienceCombatArena from './ScienceCombatArena';
import LeaderboardAndRankSection from './LeaderboardAndRankSection';
import AiTutorDrawer from './AiTutorDrawer';

import unitGeoImg from '@/src/assets/images/unit_geodynamics_strata_1796335869724.jpg';
import unitGenImg from '@/src/assets/images/unit_genetics_cell_1796335870598.jpg';
import unitEcoImg from '@/src/assets/images/unit_ecology_atlas_1796335871093.jpg';

function getLessonThumbnail(lesson: Lesson) {
  if (lesson.model3d === 'geology') return unitGeoImg;
  if (lesson.model3d === 'ecosystem') return unitEcoImg;
  return unitGenImg;
}

export default function SvtAcademyApp() {
  const [profile, setProfile] = useState<StudentProfile>(() => createDefaultProfile());
  const [activeTab, setActiveTab] = useState<ActiveTab>('lessons');
  const [selectedLevel, setSelectedLevel] = useState<LevelId>('1bac');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'ALL'>('ALL');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  // AI Tutor Drawer state
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInitialTab, setAiInitialTab] = useState<'chat' | 'generator'>('chat');
  const [aiPendingPrompt, setAiPendingPrompt] = useState<string | null>(null);

  // Reward toast
  const [rewardToast, setRewardToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setRewardToast(msg);
    window.setTimeout(() => {
      setRewardToast((curr) => (curr === msg ? null : curr));
    }, 4200);
  }, []);

  const syncProfileToServer = useCallback(async (nextProfile: StudentProfile, cityAr = 'المغرب') => {
    if (nextProfile.authMode === 'guest' && nextProfile.exp === 0 && nextProfile.rankPoints === 0) {
      return;
    }
    try {
      await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: nextProfile.id,
          displayName: nextProfile.displayName,
          cityAr,
          preferredLevel: nextProfile.preferredLevel,
          exp: nextProfile.exp,
          rankPoints: nextProfile.rankPoints,
          wins: nextProfile.wins,
          losses: nextProfile.losses,
          completedLessons: nextProfile.completedLessonIds.length,
          authMode: nextProfile.authMode,
        }),
      });
    } catch {
      // Non-blocking sync
    }
  }, []);

  const commitProfile = useCallback(
    (updater: (prev: StudentProfile) => StudentProfile, cityAr?: string) => {
      setProfile((prev) => {
        const updated = touchStudyStreak(updater(prev));
        saveStudentProfile(updated);
        void syncProfileToServer(updated, cityAr);
        return updated;
      });
    },
    [syncProfileToServer]
  );

  // Hydrate Guest Mode localStorage + check Supabase Google OAuth session migration
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const loaded = touchStudyStreak(loadStudentProfile());
      setProfile(loaded);
      setSelectedLevel(loaded.preferredLevel);
      saveStudentProfile(loaded);
    }, 0);

    const supabase = getSupabaseClient();
    if (!supabase) {
      return () => window.clearTimeout(timer);
    }

    const migrateGoogleUser = async () => {
      const { data } = await supabase.auth.getSession();
      const user = data?.session?.user;
      if (!user) return;
      const googleName =
        (user.user_metadata?.full_name as string | undefined) ||
        (user.user_metadata?.name as string | undefined) ||
        user.email?.split('@')[0] ||
        'تلميذ Google';

      setProfile((prev) => {
        const merged: StudentProfile = {
          ...prev,
          id: user.id,
          displayName: googleName,
          email: user.email,
          avatarUrl: user.user_metadata?.avatar_url as string | undefined,
          authMode: 'google',
        };
        saveStudentProfile(merged);
        void syncProfileToServer(merged);
        return merged;
      });
    };

    void migrateGoogleUser();

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        void migrateGoogleUser();
      }
    });

    return () => {
      window.clearTimeout(timer);
      authSub?.subscription?.unsubscribe();
    };
  }, [syncProfileToServer]);

  const activeLesson = useMemo(
    () => SCIENCE_CURRICULUM.find((l) => l.id === selectedLessonId) ?? null,
    [selectedLessonId]
  );

  const activeLevelMeta = useMemo(
    () => LEVELS_META.find((m) => m.id === (activeLesson?.level ?? selectedLevel)) ?? LEVELS_META[1],
    [activeLesson?.level, selectedLevel]
  );

  const filteredLessons = useMemo(() => {
    return SCIENCE_CURRICULUM.filter((lesson) => {
      const lvlOk = lesson.level === selectedLevel;
      const subOk = subjectFilter === 'ALL' || lesson.subject === subjectFilter;
      return lvlOk && subOk;
    }).sort((a, b) => a.order - b.order);
  }, [selectedLevel, subjectFilter]);

  const handleCompleteExercise = useCallback(
    (exerciseId: string) => {
      commitProfile((prev) => {
        if (prev.completedExerciseIds.includes(exerciseId)) return prev;
        return {
          ...prev,
          exp: prev.exp + REWARDS.EXERCISE_SOLVED_EXP,
          rankPoints: prev.rankPoints + REWARDS.EXERCISE_SOLVED_RANK,
          completedExerciseIds: [...prev.completedExerciseIds, exerciseId],
        };
      });
      showToast(
        `أحسنت! كسبت +${REWARDS.EXERCISE_SOLVED_EXP} EXP و +${REWARDS.EXERCISE_SOLVED_RANK} نقاط رتبة.`
      );
    },
    [commitProfile, showToast]
  );

  const handlePassMasteryQuiz = useCallback(
    (lessonId: string, score: number, total: number) => {
      let earnedNewCompletion = false;
      let rankUpName: string | null = null;

      commitProfile((prev) => {
        const alreadyDone = prev.completedLessonIds.includes(lessonId);
        const prevScore = prev.quizScores[lessonId] ?? 0;
        const bestScore = Math.max(prevScore, score);
        const oldRank = getRankForPoints(prev.rankPoints);

        const addedExp = alreadyDone ? 35 : REWARDS.LESSON_QUIZ_PASS_EXP;
        const addedRank = alreadyDone ? 2 : REWARDS.LESSON_QUIZ_PASS_RANK;
        const nextRankPts = prev.rankPoints + addedRank;
        const newRank = getRankForPoints(nextRankPts);

        if (!alreadyDone) earnedNewCompletion = true;
        if (newRank.tier > oldRank.tier) rankUpName = newRank.nameAr;

        return {
          ...prev,
          exp: prev.exp + addedExp,
          rankPoints: nextRankPts,
          completedLessonIds: alreadyDone
            ? prev.completedLessonIds
            : [...prev.completedLessonIds, lessonId],
          quizScores: {
            ...prev.quizScores,
            [lessonId]: bestScore,
          },
        };
      });

      if (rankUpName) {
        showToast(`ترقية رائعة! وصلت إلى رتبة «${rankUpName}» بعد ختم الدرس (${score}/${total})!`);
      } else if (earnedNewCompletion) {
        showToast(
          `تم تأكيد ختم الدرس بنجاح (${score}/${total})! +${REWARDS.LESSON_QUIZ_PASS_EXP} EXP و +${REWARDS.LESSON_QUIZ_PASS_RANK} نقطة رتبة.`
        );
      } else {
        showToast(`مراجعة ممتازة (${score}/${total})! تمت إضافة +35 EXP لرصيدك.`);
      }
    },
    [commitProfile, showToast]
  );

  const handleFinishArenaMatch = useCallback(
    (result: 'win' | 'loss' | 'draw', correctCount: number) => {
      const addedExp =
        result === 'win'
          ? REWARDS.ARENA_WIN_EXP
          : result === 'draw'
            ? REWARDS.ARENA_DRAW_EXP
            : REWARDS.ARENA_LOSS_EXP;
      const addedRank =
        result === 'win'
          ? REWARDS.ARENA_WIN_RANK
          : result === 'draw'
            ? REWARDS.ARENA_DRAW_RANK
            : REWARDS.ARENA_LOSS_RANK;

      commitProfile((prev) => ({
        ...prev,
        exp: prev.exp + addedExp,
        rankPoints: prev.rankPoints + addedRank,
        wins: result === 'win' ? prev.wins + 1 : prev.wins,
        losses: result === 'loss' ? prev.losses + 1 : prev.losses,
      }));

      showToast(
        result === 'win'
          ? `فوز مستحق (${correctCount} إجابات صحيحة)! +${addedExp} EXP و +${addedRank} نقطة رتبة.`
          : `انتهت الجولة! كسبت +${addedExp} EXP و +${addedRank} نقطة رتبة.`
      );
    },
    [commitProfile, showToast]
  );

  const handleUpdateProfileName = useCallback(
    (name: string, cityAr: string) => {
      commitProfile(
        (prev) => ({
          ...prev,
          displayName: name,
          authMode: prev.authMode === 'google' ? 'google' : 'local-registered',
          preferredLevel: selectedLevel,
        }),
        cityAr
      );
      showToast(`مرحباً ${name}! تمت مزامنة ملفك في قائمة المتفوقين بنجاح.`);
    },
    [commitProfile, selectedLevel, showToast]
  );

  const handleSignOutLocal = useCallback(() => {
    commitProfile((prev) => ({
      ...prev,
      authMode: 'guest',
    }));
  }, [commitProfile]);

  const openAiDrawer = useCallback((prompt?: string, tab: 'chat' | 'generator' = 'chat') => {
    setAiInitialTab(tab);
    if (prompt) setAiPendingPrompt(prompt);
    setAiOpen(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F9F8] pb-20 md:pb-12">
      <TopNavbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'lessons') {
            setSelectedLessonId(null);
          }
        }}
        onOpenAiTutor={() => openAiDrawer(undefined, 'chat')}
        rankPoints={profile.rankPoints}
        exp={profile.exp}
      />

      {/* Reward Toast Notification */}
      <AnimatePresence>
        {rewardToast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 left-1/2 z-50 w-[92%] max-w-md -translate-x-1/2 rounded-2xl border border-emerald-400 bg-slate-900 px-4 py-3 text-center text-xs font-extrabold text-white shadow-xl sm:text-sm"
          >
            <div className="flex items-center justify-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
              <span>{rewardToast}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-7xl space-y-8 px-4 pt-5 sm:px-6 lg:px-8">
        {/* LESSONS TAB */}
        {activeTab === 'lessons' && (
          <>
            {!activeLesson ? (
              <>
                <HeroSection
                  profile={profile}
                  totalLessons={SCIENCE_CURRICULUM.length}
                  onJumpToLessons={() => {
                    document
                      .getElementById('curriculum-browser')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  onOpenArena={() => setActiveTab('arena')}
                  onOpenLeaderboard={() => setActiveTab('leaderboard')}
                />

                {/* Curriculum Browser */}
                <section id="curriculum-browser" className="space-y-5">
                  <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
                    {/* Level Tabs */}
                    <div className="grid grid-cols-3 gap-2">
                      {LEVELS_META.map((lvl) => {
                        const isSelected = lvl.id === selectedLevel;
                        return (
                          <button
                            key={lvl.id}
                            type="button"
                            onClick={() => {
                              setSelectedLevel(lvl.id);
                              commitProfile((prev) => ({
                                ...prev,
                                preferredLevel: lvl.id,
                              }));
                            }}
                            className={`rounded-xl border px-3 py-3 text-center transition ${
                              isSelected
                                ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span className="block text-xs font-black sm:text-sm">
                              {lvl.shortAr}
                            </span>
                            <span
                              className={`mt-0.5 hidden text-[11px] font-semibold sm:block ${
                                isSelected ? 'text-emerald-100' : 'text-slate-500'
                              }`}
                              dir="ltr"
                            >
                              {lvl.id.toUpperCase()} BIOF
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Subject Filter + Level Description */}
                    <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-3.5 sm:flex-row sm:items-center">
                      <p className="text-xs font-semibold leading-relaxed text-slate-600 sm:text-sm">
                        {activeLevelMeta.descriptionAr}
                      </p>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {[
                          { id: 'ALL' as const, label: 'الكل', icon: BookOpen },
                          { id: 'SVT' as const, label: 'SVT', icon: Leaf },
                          { id: 'PC' as const, label: 'الفيزياء PC', icon: FlaskConical },
                        ].map((sub) => {
                          const Icon = sub.icon;
                          const active = subjectFilter === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => setSubjectFilter(sub.id)}
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                                active
                                  ? 'bg-slate-900 text-white'
                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" />
                              <span>{sub.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Lesson Cards Grid */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredLessons.map((lesson) => {
                      const isDone = profile.completedLessonIds.includes(lesson.id);
                      const quizBest = profile.quizScores[lesson.id];

                      return (
                        <article
                          key={lesson.id}
                          onClick={() => {
                            setSelectedLessonId(lesson.id);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md"
                        >
                          <div className="relative h-40 w-full overflow-hidden bg-slate-900">
                            <Image
                              src={getLessonThumbnail(lesson)}
                              alt={lesson.titleAr}
                              fill
                              referrerPolicy="no-referrer"
                              className="object-cover opacity-85 transition duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
                            <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2 text-white">
                              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-300">
                                {lesson.subject === 'SVT' ? (
                                  <Leaf className="h-3.5 w-3.5" />
                                ) : (
                                  <Atom className="h-3.5 w-3.5 text-amber-300" />
                                )}
                                {lesson.subject === 'SVT' ? 'SVT' : 'Physique-Chimie'}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-950/75 px-2 py-0.5 text-[11px] font-bold text-slate-200">
                                <Box className="h-3 w-3 text-emerald-400" />
                                نموذج 3D
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
                                <span className="truncate">{lesson.unitTitleAr}</span>
                                <span className="inline-flex shrink-0 items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {lesson.durationMinutes} د
                                </span>
                              </div>
                              <h3 className="text-base font-black leading-snug text-slate-900 group-hover:text-emerald-700">
                                {lesson.titleAr}
                              </h3>
                              <p className="text-xs font-semibold text-slate-500" dir="ltr">
                                {lesson.titleFr}
                              </p>
                              <p className="line-clamp-2 pt-1 text-xs leading-relaxed text-slate-600">
                                {lesson.summaryAr}
                              </p>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                              {isDone ? (
                                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700">
                                  <CheckCircle2 className="h-4 w-4" />
                                  <span>
                                    درس مختوم {typeof quizBest === 'number' ? `(${quizBest}/10)` : ''}
                                  </span>
                                </span>
                              ) : (
                                <span className="text-xs font-bold text-slate-500">
                                  اختبار ختم الدرس (10 أسئلة)
                                </span>
                              )}

                              <span className="text-xs font-black text-emerald-700">
                                ابدأ الدرس ←
                              </span>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              </>
            ) : (
              <LessonDetailView
                lesson={activeLesson}
                levelTitleAr={activeLevelMeta.titleAr}
                isLessonCompleted={profile.completedLessonIds.includes(activeLesson.id)}
                bestQuizScore={profile.quizScores[activeLesson.id]}
                completedExerciseIds={profile.completedExerciseIds}
                onBack={() => setSelectedLessonId(null)}
                onCompleteExercise={handleCompleteExercise}
                onPassMasteryQuiz={handlePassMasteryQuiz}
                onAskAiTutor={(prompt, tab) => openAiDrawer(prompt, tab ?? 'chat')}
              />
            )}
          </>
        )}

        {/* 2D COMBAT ARENA TAB */}
        {activeTab === 'arena' && (
          <ScienceCombatArena
            profile={profile}
            onFinishMatch={handleFinishArenaMatch}
          />
        )}

        {/* LEADERBOARD & 6-TIER RANKS TAB */}
        {activeTab === 'leaderboard' && (
          <LeaderboardAndRankSection
            profile={profile}
            onUpdateProfileName={handleUpdateProfileName}
            onSignOutLocal={handleSignOutLocal}
          />
        )}
      </main>

      {/* AI Tutor & Custom Exercise Generator Drawer */}
      <AiTutorDrawer
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        activeLesson={activeLesson}
        levelTitleAr={activeLevelMeta.titleAr}
        initialPrompt={aiPendingPrompt}
        initialTab={aiInitialTab}
        onClearInitialPrompt={() => setAiPendingPrompt(null)}
      />
    </div>
  );
}
