import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export interface DiscoveredVideoResource {
  id: string;
  title: string;
  channelName: string;
  url: string;
  youtubeId?: string;
  durationHint: string;
  focusTag: string;
  source: 'ai-grounded' | 'curated-moroccan';
}

interface IncomingHint {
  channelName: string;
  titleAr: string;
  searchQuery: string;
  durationHint: string;
  focusTag: string;
}

function extractYouTubeId(url: string): string | undefined {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '').trim();
      return id.length === 11 ? id : undefined;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v && v.length === 11) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'embed' || parts[0] === 'shorts') && parts[1]?.length === 11) {
        return parts[1];
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function buildCuratedFallbackVideos(
  hints: IncomingHint[],
  titleFr: string,
  subject: string
): DiscoveredVideoResource[] {
  const baseHints: IncomingHint[] =
    hints.length > 0
      ? hints
      : [
          {
            channelName: subject === 'SVT' ? 'YOUSVT' : 'Top Physique Chimie',
            titleAr: `شرح كامل لدرس ${titleFr} (BIOF)`,
            searchQuery: `${subject === 'SVT' ? 'YOUSVT' : 'Top Physique Chimie'} ${titleFr} maroc biof`,
            durationHint: '20 دقيقة',
            focusTag: 'شرح مبسط',
          },
          {
            channelName: subject === 'SVT' ? 'SVT FAB' : 'Prof Adrdour',
            titleAr: `تمارين تطبيقية مع التصحيح — ${titleFr}`,
            searchQuery: `${subject === 'SVT' ? 'SVT FAB' : 'Adrdour'} exercices corrigés ${titleFr}`,
            durationHint: '25 دقيقة',
            focusTag: 'تمارين وحلول',
          },
        ];

  return baseHints.map((hint, idx) => ({
    id: `curated-${idx}`,
    title: hint.titleAr,
    channelName: hint.channelName,
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(hint.searchQuery)}`,
    durationHint: hint.durationHint,
    focusTag: hint.focusTag,
    source: 'curated-moroccan',
  }));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const titleAr = typeof body?.titleAr === 'string' ? body.titleAr.trim() : '';
    const titleFr = typeof body?.titleFr === 'string' ? body.titleFr.trim() : '';
    const subject = body?.subject === 'PC' ? 'PC' : 'SVT';
    const levelAr = typeof body?.levelAr === 'string' ? body.levelAr.trim() : '';
    const curatedHints = Array.isArray(body?.curatedVideoHints)
      ? (body.curatedVideoHints as IncomingHint[])
      : [];

    if (!titleAr && !titleFr) {
      return NextResponse.json({ error: 'بيانات الدرس غير مكتملة.' }, { status: 400 });
    }

    const fallbackVideos = buildCuratedFallbackVideos(curatedHints, titleFr || titleAr, subject);

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const hasKey =
      Boolean(apiKey) && apiKey !== 'MY_GEMINI_API_KEY' && apiKey !== 'your_api_key_here';

    if (!hasKey) {
      return NextResponse.json({
        mode: 'curated-only',
        overviewAr: `تم تجميع أفضل الفيديوهات التعليمية المغربية المقترحة لدرس "${titleAr}" (${titleFr}) من قنوات المنهاج المغربي الموثوقة مثل ${
          subject === 'SVT' ? 'YOUSVT و SVT FAB' : 'Top Physique Chimie و Prof Adrdour'
        }.`,
        videos: fallbackVideos,
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const preferredChannels =
      subject === 'SVT'
        ? 'YOUSVT, SVT FAB, Keza, Prof SVT Maroc'
        : 'Top Physique Chimie, Prof Adrdour, Physique Chimie Maroc BIOF, Keza';

    const prompt = `Find real YouTube educational videos for the Moroccan high school BIOF curriculum lesson:
Level: ${levelAr}
Subject: ${subject}
Arabic Title: ${titleAr}
French Title: ${titleFr}
Prioritize trusted Moroccan educational YouTube channels: ${preferredChannels}.

In Arabic (concise, 2-3 sentences max), write a motivating study overview explaining what students should watch first and what French BIOF keywords to pay attention to while watching.`;

    const modelsToTry = [
      { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
      { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
    ];

    for (const attempt of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: attempt.model,
          contents: prompt,
          config: {
            tools: [{ googleSearch: {} }],
            thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
          },
        });

        const overviewAr =
          response.text?.trim() ||
          `مجموعة فيديوهات مختارة بعناية لدرس ${titleAr} (${titleFr}) وفق المنهاج المغربي BIOF.`;

        const groundedVideos: DiscoveredVideoResource[] = [];
        const seenUrls = new Set<string>();
        const candidates = response.candidates ?? [];
        const chunks = candidates[0]?.groundingMetadata?.groundingChunks ?? [];

        for (const chunk of chunks) {
          const web = chunk.web;
          if (!web?.uri || seenUrls.has(web.uri)) continue;
          const lowerUri = web.uri.toLowerCase();
          if (lowerUri.includes('youtube.com') || lowerUri.includes('youtu.be')) {
            seenUrls.add(web.uri);
            const ytId = extractYouTubeId(web.uri);
            groundedVideos.push({
              id: `ai-${groundedVideos.length}`,
              title: web.title || `فيديو تعليمي — ${titleFr}`,
              channelName: web.title?.toLowerCase().includes('yousvt')
                ? 'YOUSVT'
                : subject === 'SVT'
                  ? 'قناة SVT مغربية (YouTube)'
                  : 'قناة الفيزياء والكيمياء (YouTube)',
              url: web.uri,
              youtubeId: ytId,
              durationHint: 'فيديو يوتيوب',
              focusTag: ytId ? 'مشاهدة مباشرة' : 'مقترح بالذكاء الاصطناعي',
              source: 'ai-grounded',
            });
          }
        }

        const merged = [...groundedVideos.slice(0, 3), ...fallbackVideos].slice(0, 5);

        return NextResponse.json({
          mode: 'gemini-grounded',
          overviewAr,
          videos: merged,
        });
      } catch {
        // Fall through to next model or curated Moroccan channels
      }
    }

    return NextResponse.json({
      mode: 'curated-fallback',
      overviewAr: `إليك أفضل القنوات والفيديوهات المغربية الموصى بها لمراجعة درس "${titleAr}" (${titleFr}) وإتقان التمارين التطبيقية.`,
      videos: fallbackVideos,
    });
  } catch {
    return NextResponse.json(
      { error: 'تعذر تحميل الموارد التعليمية حالياً.' },
      { status: 500 }
    );
  }
}
