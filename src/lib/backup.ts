import { safeUrl } from './detect';
import type { Board, BoardIconName, BoardStatus, Item, ItemType } from './types';

export interface KeepBackup {
  version: 1;
  exportedAt: string;
  boards: Board[];
  items: Item[];
}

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

function sanitizeThumb(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('data:')) {
    return trimmed.length <= 550_000 && SAFE_DATA_IMAGE_RE.test(trimmed) ? trimmed : undefined;
  }
  return safeUrl(trimmed);
}

export function serializeBackup(boards: Board[], items: Item[]): string {
  const payload: KeepBackup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    boards,
    items,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackup(jsonText: string): KeepBackup {
  let raw: unknown;
  try {
    raw = JSON.parse(jsonText);
  } catch {
    throw new Error('ไฟล์สำรองข้อมูลไม่ใช่ JSON ที่ถูกต้อง');
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('รูปแบบไฟล์สำรองข้อมูลไม่ถูกต้อง');
  }

  const obj = raw as { boards?: unknown; items?: unknown; exportedAt?: unknown };
  if (!Array.isArray(obj.boards) || !Array.isArray(obj.items)) {
    throw new Error('ไฟล์สำรองข้อมูลไม่มีรายการ boards หรือ items');
  }

  const now = new Date().toISOString();
  const boards: Board[] = [];
  for (const b of obj.boards) {
    if (!b || typeof b !== 'object') continue;
    const row = b as Partial<Board>;
    const title = typeof row.title === 'string' ? row.title.trim().slice(0, 120) : '';
    const id = typeof row.id === 'string' ? row.id.trim() : '';
    if (!id || !title) continue;
    boards.push({
      id,
      title,
      icon: row.icon && VALID_ICONS.has(row.icon) ? row.icon : 'bookmark',
      color:
        typeof row.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(row.color)
          ? row.color
          : '#4A6B41',
      coverUrl: sanitizeThumb(row.coverUrl),
      status: row.status && VALID_STATUSES.has(row.status) ? row.status : 'active',
      pinned: Boolean(row.pinned),
      createdAt: typeof row.createdAt === 'string' ? row.createdAt : now,
      updatedAt: typeof row.updatedAt === 'string' ? row.updatedAt : now,
    });
  }

  const boardIds = new Set(boards.map((b) => b.id));
  const items: Item[] = [];
  for (const it of obj.items) {
    if (!it || typeof it !== 'object') continue;
    const row = it as Partial<Item>;
    const boardId = typeof row.boardId === 'string' ? row.boardId.trim() : '';
    const title = typeof row.title === 'string' ? row.title.trim().slice(0, 240) : '';
    if (!boardId || !boardIds.has(boardId) || !title) continue;
    if (!row.type || !VALID_TYPES.has(row.type)) continue;
    items.push({
      id: typeof row.id === 'string' && row.id.trim() ? row.id.trim() : `i-${crypto.randomUUID()}`,
      boardId,
      type: row.type,
      title,
      url: typeof row.url === 'string' ? safeUrl(row.url) : undefined,
      content: typeof row.content === 'string' ? row.content.slice(0, 20_000) : undefined,
      thumbUrl: sanitizeThumb(row.thumbUrl),
      duration: typeof row.duration === 'string' ? row.duration.slice(0, 20) : undefined,
      sizeBytes:
        typeof row.sizeBytes === 'number' && Number.isFinite(row.sizeBytes) && row.sizeBytes > 0
          ? Math.floor(row.sizeBytes)
          : 0,
      done: Boolean(row.done),
      position: typeof row.position === 'number' && Number.isFinite(row.position) ? row.position : 0,
      createdAt: typeof row.createdAt === 'string' ? row.createdAt : now,
      updatedAt: typeof row.updatedAt === 'string' ? row.updatedAt : now,
    });
  }

  return {
    version: 1,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : now,
    boards,
    items,
  };
}
