import type { ItemType } from './types';

export interface DetectedInput {
  type: ItemType;
  url?: string;
  title: string;
  content?: string;
}

const VIDEO_HOSTS = [
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'vimeo.com',
  'www.vimeo.com',
  'player.vimeo.com',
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
      const host = parsed.hostname.toLowerCase();

      if (VIDEO_HOSTS.includes(host)) {
        return {
          type: 'video',
          url: valid,
          title: parsed.hostname.replace(/^www\./, '') + parsed.pathname,
        };
      }

      if (IMAGE_EXT_RE.test(parsed.pathname)) {
        const name = parsed.pathname.split('/').pop() || parsed.hostname;
        return {
          type: 'image',
          url: valid,
          title: decodeURIComponent(name),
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
