import {
  INITIAL_CURRICULUM,
  INITIAL_TEACHER_NOTES,
  type Lesson,
  type TeacherNote,
} from '@/src/data/svtCurriculum';
import { DEFAULT_TEACHER_PIN } from './teacherConfig';

const STORAGE_KEYS = {
  CURRICULUM: 'svt_maroc_curriculum_v1',
  NOTES: 'svt_maroc_teacher_notes_v1',
  PROGRESS: 'svt_maroc_student_progress_v1',
  TEACHER_PIN: 'svt_maroc_teacher_pin_v1',
} as const;

export interface StudentProgress {
  completedLessonIds: string[];
  completedExerciseIds: string[];
  streakDays: number;
  lastStudyDate: string | null;
}

export interface MasteryBadge {
  id: string;
  titleAr: string;
  subtitleFr: string;
  descriptionAr: string;
  earned: boolean;
  progressText: string;
}

export interface CurriculumBackupPayload {
  version: 1;
  exportedAt: string;
  lessons: Lesson[];
  notes: TeacherNote[];
}

export const DEFAULT_STUDENT_PROGRESS: StudentProgress = {
  completedLessonIds: [],
  completedExerciseIds: [],
  streakDays: 1,
  lastStudyDate: null,
};

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export function loadCurriculum(): Lesson[] {
  if (!isBrowser()) return INITIAL_CURRICULUM;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.CURRICULUM);
    if (!raw) return INITIAL_CURRICULUM;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as Lesson[];
    }
    return INITIAL_CURRICULUM;
  } catch {
    return INITIAL_CURRICULUM;
  }
}

export function saveCurriculum(lessons: Lesson[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.CURRICULUM, JSON.stringify(lessons));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function loadTeacherNotes(): TeacherNote[] {
  if (!isBrowser()) return INITIAL_TEACHER_NOTES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.NOTES);
    if (!raw) return INITIAL_TEACHER_NOTES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as TeacherNote[];
    }
    return INITIAL_TEACHER_NOTES;
  } catch {
    return INITIAL_TEACHER_NOTES;
  }
}

export function saveTeacherNotes(notes: TeacherNote[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function loadStudentProgress(): StudentProgress {
  if (!isBrowser()) return DEFAULT_STUDENT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (!raw) return DEFAULT_STUDENT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudentProgress>;
    return {
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      completedExerciseIds: Array.isArray(parsed.completedExerciseIds)
        ? parsed.completedExerciseIds
        : [],
      streakDays: typeof parsed.streakDays === 'number' && parsed.streakDays >= 1 ? parsed.streakDays : 1,
      lastStudyDate: typeof parsed.lastStudyDate === 'string' ? parsed.lastStudyDate : null,
    };
  } catch {
    return DEFAULT_STUDENT_PROGRESS;
  }
}

export function saveStudentProgress(progress: StudentProgress): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function recordStudyActivity(current: StudentProgress): StudentProgress {
  const today = new Date().toISOString().slice(0, 10);
  if (current.lastStudyDate === today) {
    return current;
  }

  let nextStreak = current.streakDays;
  if (current.lastStudyDate) {
    const prevDate = new Date(current.lastStudyDate);
    const currDate = new Date(today);
    const diffDays = Math.round(
      (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays === 1) {
      nextStreak = current.streakDays + 1;
    } else if (diffDays > 1) {
      nextStreak = 1;
    }
  } else {
    nextStreak = 1;
  }

  return {
    ...current,
    streakDays: nextStreak,
    lastStudyDate: today,
  };
}

export function getStoredTeacherPin(): string {
  if (!isBrowser()) return DEFAULT_TEACHER_PIN;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS.TEACHER_PIN);
    return stored && stored.trim().length >= 4 ? stored.trim() : DEFAULT_TEACHER_PIN;
  } catch {
    return DEFAULT_TEACHER_PIN;
  }
}

export function setStoredTeacherPin(newPin: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.TEACHER_PIN, newPin.trim());
  } catch {
    // Ignore storage errors
  }
}

export function computeMasteryBadges(
  lessons: Lesson[],
  progress: StudentProgress
): MasteryBadge[] {
  const completedSet = new Set(progress.completedLessonIds);
  const solvedExSet = new Set(progress.completedExerciseIds);

  const geologyLessons = lessons.filter((l) => l.unitTheme === 'geology');
  const geologyDone = geologyLessons.filter((l) => completedSet.has(l.id)).length;

  const biologyLessons = lessons.filter((l) => l.unitTheme === 'biology');
  const biologyDone = biologyLessons.filter((l) => completedSet.has(l.id)).length;

  const ecologyLessons = lessons.filter((l) => l.unitTheme === 'ecology');
  const ecologyDone = ecologyLessons.filter((l) => completedSet.has(l.id)).length;

  const totalExercises = lessons.reduce((acc, l) => acc + l.exercises.length, 0);
  const solvedExercises = lessons.reduce(
    (acc, l) => acc + l.exercises.filter((e) => solvedExSet.has(e.id)).length,
    0
  );

  const geoTarget = Math.min(2, Math.max(1, geologyLessons.length));
  const bioTarget = Math.min(3, Math.max(1, biologyLessons.length));
  const ecoTarget = Math.min(2, Math.max(1, ecologyLessons.length));
  const exTarget = Math.min(4, Math.max(1, totalExercises));

  return [
    {
      id: 'badge-geology',
      titleAr: 'مستكشف الجيولوجيا',
      subtitleFr: 'Explorateur Géologique',
      descriptionAr: 'إتمام درسين على الأقل في الجيوديناميكية والخريطة الجيولوجية أو السلاسل الجبلية.',
      earned: geologyDone >= geoTarget,
      progressText: `${geologyDone} / ${geoTarget}`,
    },
    {
      id: 'badge-genetics',
      titleAr: 'خبير الوراثة والطاقة',
      subtitleFr: 'Maître Biologie & Génétique',
      descriptionAr: 'إتمام 3 دروس في الخبر الوراثي أو استهلاك وإنتاج المادة العضوية.',
      earned: biologyDone >= bioTarget,
      progressText: `${biologyDone} / ${bioTarget}`,
    },
    {
      id: 'badge-ecology',
      titleAr: 'حارس التوازن البيئي',
      subtitleFr: 'Gardien de l’Écologie',
      descriptionAr: 'إتمام درسين في علم البيئة أو تثمين النفايات وحماية الوسط الطبيعي.',
      earned: ecologyDone >= ecoTarget,
      progressText: `${ecologyDone} / ${ecoTarget}`,
    },
    {
      id: 'badge-exam-ready',
      titleAr: 'جاهز للامتحان',
      subtitleFr: 'Prêt pour le National / Régional',
      descriptionAr: 'إنجاز والتحقق من 4 تمارين تطبيقية أو وطنية على الأقل.',
      earned: solvedExercises >= exTarget,
      progressText: `${solvedExercises} / ${exTarget}`,
    },
  ];
}

export function buildBackupJson(lessons: Lesson[], notes: TeacherNote[]): string {
  const payload: CurriculumBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    lessons,
    notes,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(rawText: string): {
  ok: true;
  lessons: Lesson[];
  notes: TeacherNote[];
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawText) as Partial<CurriculumBackupPayload>;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.lessons)) {
      return {
        ok: false,
        error: 'ملف JSON لا يحتوي على مصفوفة دروس صالحة (lessons).',
      };
    }

    const validLessons = parsed.lessons.filter(
      (item): item is Lesson =>
        Boolean(
          item &&
            typeof item.id === 'string' &&
            typeof item.titleAr === 'string' &&
            typeof item.level === 'string' &&
            Array.isArray(item.sections) &&
            Array.isArray(item.glossary) &&
            Array.isArray(item.exercises)
        )
    );

    if (validLessons.length === 0) {
      return {
        ok: false,
        error: 'لم يتم العثور على أي درس صالح داخل الملف المستورد.',
      };
    }

    const validNotes = Array.isArray(parsed.notes)
      ? parsed.notes.filter(
          (n): n is TeacherNote =>
            Boolean(n && typeof n.id === 'string' && typeof n.titleAr === 'string')
        )
      : INITIAL_TEACHER_NOTES;

    return {
      ok: true,
      lessons: validLessons,
      notes: validNotes,
    };
  } catch {
    return {
      ok: false,
      error: 'تعذر قراءة الملف. تأكد من أنه ملف JSON سليم ومُصدَّر من المنصة.',
    };
  }
}
