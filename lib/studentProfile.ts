import type { LevelId } from '@/src/data/svtCurriculum';

const PROFILE_KEY = 'maroc_science_student_profile_v2';

export interface StudentProfile {
  id: string;
  displayName: string;
  email?: string;
  avatarUrl?: string;
  authMode: 'guest' | 'local-registered' | 'google';
  preferredLevel: LevelId;
  exp: number;
  rankPoints: number;
  wins: number;
  losses: number;
  completedLessonIds: string[];
  quizScores: Record<string, number>;
  completedExerciseIds: string[];
  streakDays: number;
  lastStudyDate: string | null;
}

function generateGuestId(): string {
  return `guest-${Math.random().toString(36).slice(2, 10)}`;
}

export function createDefaultProfile(): StudentProfile {
  return {
    id: generateGuestId(),
    displayName: 'تلميذ زائر',
    authMode: 'guest',
    preferredLevel: '1bac',
    exp: 0,
    rankPoints: 0,
    wins: 0,
    losses: 0,
    completedLessonIds: [],
    quizScores: {},
    completedExerciseIds: [],
    streakDays: 1,
    lastStudyDate: null,
  };
}

export function loadStudentProfile(): StudentProfile {
  if (typeof window === 'undefined') return createDefaultProfile();
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed = JSON.parse(raw) as Partial<StudentProfile>;
    const base = createDefaultProfile();
    return {
      ...base,
      ...parsed,
      id: typeof parsed.id === 'string' && parsed.id ? parsed.id : base.id,
      displayName:
        typeof parsed.displayName === 'string' && parsed.displayName.trim()
          ? parsed.displayName
          : base.displayName,
      exp: typeof parsed.exp === 'number' && parsed.exp >= 0 ? parsed.exp : 0,
      rankPoints:
        typeof parsed.rankPoints === 'number' && parsed.rankPoints >= 0
          ? parsed.rankPoints
          : 0,
      wins: typeof parsed.wins === 'number' && parsed.wins >= 0 ? parsed.wins : 0,
      losses: typeof parsed.losses === 'number' && parsed.losses >= 0 ? parsed.losses : 0,
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      quizScores:
        parsed.quizScores && typeof parsed.quizScores === 'object'
          ? parsed.quizScores
          : {},
      completedExerciseIds: Array.isArray(parsed.completedExerciseIds)
        ? parsed.completedExerciseIds
        : [],
      streakDays:
        typeof parsed.streakDays === 'number' && parsed.streakDays >= 1
          ? parsed.streakDays
          : 1,
    };
  } catch {
    return createDefaultProfile();
  }
}

export function saveStudentProfile(profile: StudentProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota issues
  }
}

export function touchStudyStreak(profile: StudentProfile): StudentProfile {
  const today = new Date().toISOString().slice(0, 10);
  if (profile.lastStudyDate === today) return profile;

  let nextStreak = profile.streakDays;
  if (profile.lastStudyDate) {
    const prev = new Date(profile.lastStudyDate);
    const curr = new Date(today);
    const diff = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 1) nextStreak = profile.streakDays + 1;
    else if (diff > 1) nextStreak = 1;
  }

  return {
    ...profile,
    streakDays: nextStreak,
    lastStudyDate: today,
  };
}
