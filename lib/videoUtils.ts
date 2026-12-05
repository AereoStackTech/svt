export type ParsedVideo =
  | { kind: 'empty' }
  | { kind: 'youtube'; embedUrl: string; watchUrl: string; videoId: string }
  | { kind: 'vimeo'; embedUrl: string; watchUrl: string }
  | { kind: 'direct'; src: string }
  | { kind: 'invalid'; message: string };

/**
 * Safely validates and converts a teacher-supplied video URL into an inline embed
 * or direct HTML5 video source. Rejects unsafe protocols (e.g. javascript:).
 */
export function parseVideoUrl(rawUrl?: string | null): ParsedVideo {
  const trimmed = (rawUrl ?? '').trim();
  if (!trimmed) {
    return { kind: 'empty' };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return {
      kind: 'invalid',
      message: 'الرابط غير صالح. يرجى إدخال رابط YouTube أو رابط فيديو مباشر يبدأ بـ https://',
    };
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return {
      kind: 'invalid',
      message: 'يُسمح فقط بروابط الفيديو الآمنة (https:// أو http://).',
    };
  }

  const host = url.hostname.replace(/^www\./, '').toLowerCase();

  // YouTube formats: watch?v=, youtu.be/, embed/, shorts/
  if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtu.be' ||
    host === 'youtube-nocookie.com'
  ) {
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = url.pathname.split('/').filter(Boolean)[0] ?? '';
    } else if (url.pathname.startsWith('/embed/')) {
      videoId = url.pathname.split('/')[2] ?? '';
    } else if (url.pathname.startsWith('/shorts/')) {
      videoId = url.pathname.split('/')[2] ?? '';
    } else {
      videoId = url.searchParams.get('v') ?? '';
    }

    const cleanId = videoId.replace(/[^a-zA-Z0-9_-]/g, '');
    if (cleanId.length >= 6 && cleanId.length <= 20) {
      return {
        kind: 'youtube',
        videoId: cleanId,
        embedUrl: `https://www.youtube-nocookie.com/embed/${cleanId}?rel=0&modestbranding=1`,
        watchUrl: `https://www.youtube.com/watch?v=${cleanId}`,
      };
    }

    return {
      kind: 'invalid',
      message: 'تعذر استخراج معرف فيديو YouTube من هذا الرابط.',
    };
  }

  // Vimeo support
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const segments = url.pathname.split('/').filter(Boolean);
    const idCandidate = segments[segments.length - 1] ?? '';
    if (/^\d+$/.test(idCandidate)) {
      return {
        kind: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${idCandidate}`,
        watchUrl: `https://vimeo.com/${idCandidate}`,
      };
    }
  }

  // Direct HTML5 video files
  const lowerPath = url.pathname.toLowerCase();
  if (
    lowerPath.endsWith('.mp4') ||
    lowerPath.endsWith('.webm') ||
    lowerPath.endsWith('.ogg') ||
    lowerPath.endsWith('.m4v') ||
    lowerPath.endsWith('.mov')
  ) {
    return { kind: 'direct', src: url.toString() };
  }

  // Fallback for direct streaming URLs without standard extension
  return { kind: 'direct', src: url.toString() };
}
