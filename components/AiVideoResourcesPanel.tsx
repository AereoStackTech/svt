'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ExternalLink,
  PlayCircle,
  RefreshCw,
  Sparkles,
  Tv,
  Youtube,
} from 'lucide-react';
import type { Lesson } from '@/src/data/svtCurriculum';

interface DiscoveredVideo {
  id: string;
  title: string;
  channelName: string;
  url: string;
  youtubeId?: string;
  durationHint: string;
  focusTag: string;
  source: 'ai-grounded' | 'curated-moroccan';
}

interface AiVideoResourcesPanelProps {
  lesson: Lesson;
  levelTitleAr: string;
}

export default function AiVideoResourcesPanel({
  lesson,
  levelTitleAr,
}: AiVideoResourcesPanelProps) {
  const [overviewAr, setOverviewAr] = useState<string>('');
  const [videos, setVideos] = useState<DiscoveredVideo[]>([]);
  const [activeEmbedId, setActiveEmbedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchResources = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId: lesson.id,
          titleAr: lesson.titleAr,
          titleFr: lesson.titleFr,
          subject: lesson.subject,
          levelAr: levelTitleAr,
          curatedVideoHints: lesson.curatedVideoHints,
        }),
      });
      const data = await res.json();
      if (Array.isArray(data?.videos)) {
        setVideos(data.videos);
        const firstEmbed = data.videos.find((v: DiscoveredVideo) => Boolean(v.youtubeId));
        setActiveEmbedId(firstEmbed?.youtubeId ?? null);
      }
      if (typeof data?.overviewAr === 'string') {
        setOverviewAr(data.overviewAr);
      }
    } catch {
      const fallback: DiscoveredVideo[] = lesson.curatedVideoHints.map((h, i) => ({
        id: `local-${i}`,
        title: h.titleAr,
        channelName: h.channelName,
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(h.searchQuery)}`,
        durationHint: h.durationHint,
        focusTag: h.focusTag,
        source: 'curated-moroccan',
      }));
      setVideos(fallback);
      setOverviewAr(
        `اخترنا لك أفضل القنوات التعليمية المغربية الموثوقة لمراجعة درس ${lesson.titleAr} (${lesson.titleFr}).`
      );
    } finally {
      setIsLoading(false);
    }
  }, [lesson.curatedVideoHints, lesson.id, lesson.subject, lesson.titleAr, lesson.titleFr, levelTitleAr]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchResources();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchResources]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <Youtube className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 sm:text-lg">
              فيديوهات الشرح المكتشفة تلقائياً بالذكاء الاصطناعي
            </h3>
            <p className="text-xs text-slate-500">
              أفضل شروحات المنهاج المغربي BIOF (YOUSVT، SVT FAB، Top Physique Chimie، Prof Adrdour)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void fetchResources()}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>تحديث الاقتراحات</span>
        </button>
      </div>

      {overviewAr && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-sm leading-relaxed text-emerald-950">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <p>{overviewAr}</p>
        </div>
      )}

      {activeEmbedId && (
        <div className="mb-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
          <div className="aspect-video w-full">
            <iframe
              src={`https://www.youtube.com/embed/${activeEmbedId}?rel=0`}
              title={`شرح درس ${lesson.titleAr}`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {isLoading && videos.length === 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-24 rounded-xl border border-slate-200 bg-slate-100 p-4"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {videos.map((video) => {
            const isSelectedEmbed = Boolean(video.youtubeId && video.youtubeId === activeEmbedId);
            return (
              <div
                key={video.id}
                className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition ${
                  isSelectedEmbed
                    ? 'border-emerald-500 bg-emerald-50/50'
                    : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-extrabold text-rose-700">
                      <Tv className="h-3.5 w-3.5" />
                      {video.channelName}
                    </span>
                    <span className="font-semibold text-slate-500">{video.durationHint}</span>
                  </div>
                  <h4 className="text-sm font-bold leading-snug text-slate-900">
                    {video.title}
                  </h4>
                  <p className="text-xs font-medium text-emerald-700">{video.focusTag}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {video.youtubeId && (
                    <button
                      type="button"
                      onClick={() => setActiveEmbedId(video.youtubeId ?? null)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                    >
                      <PlayCircle className="h-3.5 w-3.5" />
                      <span>{isSelectedEmbed ? 'قيد التشغيل' : 'تشغيل هنا'}</span>
                    </button>
                  )}
                  <a
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:border-rose-300 hover:text-rose-700"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>مشاهدة على YouTube</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
