import type { ItemType } from './types';

export interface DetectedInput {
  type: ItemType;
  url?: string;
  title: string;
  content?: string;
  thumbUrl?: string;
}

const VIDEO_HOSTS = [
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'vimeo.com',
  'www.vimeo.com',
  'player.vimeo.com',
  'fb.watch',
  'tiktok.com',
  'www.tiktok.com',
  'vm.tiktok.com',
];

const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|avif|svg)(\?.*)?$/i;
const TASK_PREFIX_RE = /^(?:-\s*)?\[\s*\]\s+(.+)$/;

export function safeUrl(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function extractYouTubeId(parsed: URL): string | undefined {
  const host = parsed.hostname.toLowerCase();
  if (host === 'youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0];
    return id && /^[A-Za-z0-9_-]{6,15}$/.test(id) ? id : undefined;
  }
  if (host === 'youtube.com' || host === 'www.youtube.com' || host === 'm.youtube.com') {
    const v = parsed.searchParams.get('v');
    if (v && /^[A-Za-z0-9_-]{6,15}$/.test(v)) return v;
    const shorts = parsed.pathname.match(/^\/shorts\/([A-Za-z0-9_-]{6,15})/);
    if (shorts) return shorts[1];
  }
  return undefined;
}

function isSocialVideoUrl(parsed: URL): boolean {
  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname.toLowerCase();
  if (VIDEO_HOSTS.includes(host)) return true;
  if (
    (host.endsWith('facebook.com') || host === 'fb.com') &&
    (path.startsWith('/reel') ||
      path.startsWith('/watch') ||
      path.startsWith('/share/r/') ||
      path.startsWith('/share/v/') ||
      path.includes('/videos/'))
  ) {
    return true;
  }
  if (host.endsWith('instagram.com') && path.startsWith('/reel')) {
    return true;
  }
  return false;
}

export function detectInput(raw: string): DetectedInput {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { type: 'note', title: 'Untitled note', content: '' };
  }

  const taskMatch = trimmed.match(TASK_PREFIX_RE);
  if (taskMatch) {
    return {
      type: 'task',
      title: taskMatch[1].trim(),
    };
  }

  // Single-line URL check
  if (!/\s/.test(trimmed)) {
    const valid = safeUrl(trimmed);
    if (valid) {
      const parsed = new URL(valid);

      if (isSocialVideoUrl(parsed)) {
        const ytId = extractYouTubeId(parsed);
        return {
          type: 'video',
          url: valid,
          title: parsed.hostname.replace(/^www\./, '') + parsed.pathname,
          thumbUrl: ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : undefined,
        };
      }

      if (IMAGE_EXT_RE.test(parsed.pathname)) {
        const name = parsed.pathname.split('/').pop() || parsed.hostname;
        return {
          type: 'image',
          url: valid,
          title: decodeURIComponent(name),
          thumbUrl: valid,
        };
      }

      const pathPart = parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : '';
      return {
        type: 'link',
        url: valid,
        title: `${parsed.hostname.replace(/^www\./, '')}${pathPart}`.slice(0, 120),
      };
    }
  }

  const firstLine = trimmed.split(/\r?\n/)[0].trim();
  return {
    type: 'note',
    title: firstLine.slice(0, 100) || 'Untitled note',
    content: trimmed,
  };
}
