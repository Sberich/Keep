import { safeUrl } from '../../../src/lib/detect';
import type { BoardIconName, BoardStatus, ItemType } from '../../../src/lib/types';

const VALID_TYPES = new Set<ItemType>(['link', 'image', 'video', 'file', 'note', 'task']);
const VALID_STATUSES = new Set<BoardStatus>(['active', 'archived', 'trashed']);
const VALID_ICONS = new Set<BoardIconName>([
  'gamepad',
  'plane',
  'graduation-cap',
  'briefcase',
  'lightbulb',
  'film',
  'heart',
  'bookmark',
  'folder',
  'code',
  'music',
  'sparkles',
]);

const SAFE_DATA_IMAGE_RE = /^data:image\/(webp|png|jpe?g|gif|avif);base64,[A-Za-z0-9+/=]+$/i;
const MAX_DATA_IMAGE_CHARS = 550_000;

export function isValidIcon(value: unknown): value is BoardIconName {
  return typeof value === 'string' && VALID_ICONS.has(value as BoardIconName);
}

export function sanitizeImageUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('data:')) {
    if (trimmed.length <= MAX_DATA_IMAGE_CHARS && SAFE_DATA_IMAGE_RE.test(trimmed)) {
      return trimmed;
    }
    return undefined;
  }
  return safeUrl(trimmed);
}

export function isSafeFetchUrl(raw: string): boolean {
  const valid = safeUrl(raw);
  if (!valid) return false;
  let parsed: URL;
  try {
    parsed = new URL(valid);
  } catch {
    return false;
  }
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return false;
  }
  // IPv4 private / loopback / link-local / CGNAT
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return false;
    }
  }
  // IPv6 private / link-local
  if (host.includes(':')) {
    if (host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80')) {
      return false;
    }
  }
  return true;
}

export function parseJsonObject(value: unknown): Record<string, unknown> | null {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

export interface ValidatedItemInput {
  boardId: string;
  type: ItemType;
  title: string;
  url?: string;
  content?: string;
  thumbUrl?: string;
  duration?: string;
  sizeBytes: number;
  done: boolean;
}

export function validateItemInput(
  raw: Partial<ValidatedItemInput>,
): { ok: true; data: ValidatedItemInput } | { ok: false; error: string } {
  const boardId = typeof raw.boardId === 'string' ? raw.boardId.trim() : '';
  if (!boardId) return { ok: false, error: 'boardId is required' };

  const type = raw.type;
  if (!type || !VALID_TYPES.has(type)) {
    return { ok: false, error: 'Invalid item type' };
  }

  const title = typeof raw.title === 'string' ? raw.title.trim().slice(0, 240) : '';
  if (!title) return { ok: false, error: 'title is required' };

  const url = typeof raw.url === 'string' ? safeUrl(raw.url) : undefined;
  const thumbUrl = sanitizeImageUrl(raw.thumbUrl);

  const rawContent = typeof raw.content === 'string' ? raw.content : undefined;
  const maxContentChars =
    type === 'file' && rawContent && /^data:[^;,]+;base64,/i.test(rawContent)
      ? 250_000
      : 20_000;

  return {
    ok: true,
    data: {
      boardId,
      type,
      title,
      url,
      content: rawContent !== undefined ? rawContent.slice(0, maxContentChars) : undefined,
      thumbUrl,
      duration: typeof raw.duration === 'string' ? raw.duration.slice(0, 20) : undefined,
      sizeBytes:
        typeof raw.sizeBytes === 'number' && Number.isFinite(raw.sizeBytes) && raw.sizeBytes > 0
          ? Math.floor(raw.sizeBytes)
          : 0,
      done: Boolean(raw.done),
    },
  };
}

export interface ValidatedBoardInput {
  title: string;
  icon: BoardIconName;
  color: string;
  coverUrl?: string;
  status: BoardStatus;
  pinned: boolean;
}

export function validateBoardInput(
  raw: Partial<ValidatedBoardInput>,
): { ok: true; data: ValidatedBoardInput } | { ok: false; error: string } {
  const title = typeof raw.title === 'string' ? raw.title.trim().slice(0, 120) : '';
  if (!title) return { ok: false, error: 'title is required' };

  const icon = isValidIcon(raw.icon) ? raw.icon : 'bookmark';
  const color =
    typeof raw.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.color) ? raw.color : '#4A6B41';
  const status = raw.status && VALID_STATUSES.has(raw.status) ? raw.status : 'active';
  const coverUrl = sanitizeImageUrl(raw.coverUrl);

  return {
    ok: true,
    data: {
      title,
      icon,
      color,
      coverUrl,
      status,
      pinned: Boolean(raw.pinned),
    },
  };
}
