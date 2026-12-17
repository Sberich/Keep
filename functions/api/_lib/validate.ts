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
  const thumbUrl =
    typeof raw.thumbUrl === 'string' &&
    (raw.thumbUrl.startsWith('data:image/') || safeUrl(raw.thumbUrl))
      ? raw.thumbUrl
      : undefined;

  return {
    ok: true,
    data: {
      boardId,
      type,
      title,
      url,
      content: typeof raw.content === 'string' ? raw.content.slice(0, 20_000) : undefined,
      thumbUrl,
      duration: typeof raw.duration === 'string' ? raw.duration.slice(0, 20) : undefined,
      sizeBytes: typeof raw.sizeBytes === 'number' && raw.sizeBytes > 0 ? Math.floor(raw.sizeBytes) : 0,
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

  const icon = raw.icon && VALID_ICONS.has(raw.icon) ? raw.icon : 'bookmark';
  const color = typeof raw.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.color) ? raw.color : '#7C3AED';
  const status = raw.status && VALID_STATUSES.has(raw.status) ? raw.status : 'active';
  const coverUrl =
    typeof raw.coverUrl === 'string' &&
    (raw.coverUrl.startsWith('data:image/') || safeUrl(raw.coverUrl))
      ? raw.coverUrl
      : undefined;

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
