'use client';

import React from 'react';
import { Pin, Calendar, Compass, Plus } from 'lucide-react';
import { LEVELS_META, type LevelId, type TeacherNote, type TrackId } from '@/src/data/svtCurriculum';

interface TeacherNotesSectionProps {
  notes: TeacherNote[];
  selectedLevel: LevelId;
  selectedTrack: TrackId;
  isTeacherMode: boolean;
  onOpenNotesManager: () => void;
}

export default function TeacherNotesSection({
  notes,
  selectedLevel,
  selectedTrack,
  isTeacherMode,
  onOpenNotesManager,
}: TeacherNotesSectionProps) {
  const filteredNotes = notes
    .filter((note) => {
      const levelOk = note.level === 'all' || note.level === selectedLevel;
      const trackOk =
        note.track === 'ALL' || selectedTrack === 'ALL' || note.track === selectedTrack;
      return levelOk && trackOk;
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });

  const getLevelLabel = (lvl: LevelId | 'all') => {
    if (lvl === 'all') return 'جميع المستويات';
    return LEVELS_META.find((m) => m.id === lvl)?.shortAr ?? lvl;
  };

  return (
    <section
      id="teacher-notes"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 scroll-mt-20"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold text-amber-800 mb-1.5">
            تواصل تربوي مباشر من الأستاذة
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
            ملاحظات وتوجيهات الأستاذة
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            تذكيرات بالفروض والامتحانات، ونصائح منهجية مخصصة لمستواك الحالي.
          </p>
        </div>

        {isTeacherMode && (
          <button
            type="button"
            onClick={onOpenNotesManager}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة أو تعديل الملاحظات</span>
          </button>
        )}
      </div>

      {filteredNotes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          لا توجد ملاحظات مسجلة لهذا المستوى والمسلك حالياً.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              className={`rounded-xl border p-6 flex flex-col justify-between gap-4 transition-colors ${
                note.pinned
                  ? 'border-amber-300/90 bg-amber-50/40'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Compass className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span className="text-slate-700">{note.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{getLevelLabel(note.level)}</span>
                  </div>

                  {note.pinned && (
                    <span className="inline-flex items-center gap-1 text-amber-800 font-semibold">
                      <Pin className="w-3.5 h-3.5 shrink-0" />
                      <span>مثبت</span>
                    </span>
                  )}
                </div>

                <h3 className="font-display font-bold text-lg text-slate-900 leading-snug">
                  {note.titleAr}
                </h3>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {note.contentAr}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{note.createdAt}</span>
                </span>
                <span>
                  {note.track === 'ALL' ? 'SVT & PC' : `مسلك ${note.track}`}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
