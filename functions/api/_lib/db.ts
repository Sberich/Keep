import type { Board, BoardIconName, BoardStatus, Item, ItemType } from '../../../src/lib/types';

export interface Env {
  DB: D1Database;
  KEEP_PASSWORD?: string;
  SESSION_SECRET?: string;
}

export interface BoardRow {
  id: string;
  title: string;
  icon: string;
  color: string;
  cover_url: string | null;
  status: string;
  pinned: number;
  created_at: string;
  updated_at: string;
}

export interface ItemRow {
  id: string;
  board_id: string;
  type: string;
  title: string;
  url: string | null;
  content: string | null;
  thumb_url: string | null;
  duration: string | null;
  size_bytes: number;
  done: number;
  position: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export function mapBoardRow(row: BoardRow): Board {
  return {
    id: row.id,
    title: row.title,
    icon: row.icon as BoardIconName,
    color: row.color,
    coverUrl: row.cover_url ?? undefined,
    status: row.status as BoardStatus,
    pinned: Boolean(row.pinned),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapItemRow(row: ItemRow): Item {
  return {
    id: row.id,
    boardId: row.board_id,
    type: row.type as ItemType,
    title: row.title,
    url: row.url ?? undefined,
    content: row.content ?? undefined,
    thumbUrl: row.thumb_url ?? undefined,
    duration: row.duration ?? undefined,
    sizeBytes: row.size_bytes ?? 0,
    done: Boolean(row.done),
    position: row.position ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...headers,
    },
  });
}

export function getSessionSecret(env: Env): string {
  return env.SESSION_SECRET || env.KEEP_PASSWORD || '';
}

export function classifyDbError(
  err: unknown,
  hasDbBinding: boolean,
): { status: number; code: string; message: string } {
  if (!hasDbBinding) {
    return {
      status: 503,
      code: 'missing_binding',
      message: 'ยังไม่ได้ผูกฐานข้อมูล D1 (Binding ชื่อ DB) ใน Cloudflare Pages → Settings → Bindings',
    };
  }
  const raw = err instanceof Error ? err.message : String(err ?? '');
  if (/no such table/i.test(raw)) {
    return {
      status: 503,
      code: 'missing_table',
      message: 'ยังไม่ได้สร้างตารางในฐานข้อมูล D1 (กรุณารัน db/schema.sql)',
    };
  }
  return {
    status: 500,
    code: 'db_error',
    message: raw ? `Database error: ${raw.slice(0, 180)}` : 'Database error',
  };
}

export function dbErrorResponse(err: unknown, env: Env): Response {
  const info = classifyDbError(err, Boolean(env?.DB));
  return json({ error: info.message, code: info.code }, info.status);
}

export async function ensureSchema(db: D1Database): Promise<void> {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS boards (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'bookmark',
      color TEXT NOT NULL DEFAULT '#4A6B41',
      cover_url TEXT,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived', 'trashed')),
      pinned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      board_id TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('link', 'image', 'video', 'file', 'note', 'task')),
      title TEXT NOT NULL,
      url TEXT,
      content TEXT,
      thumb_url TEXT,
      duration TEXT,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      done INTEGER NOT NULL DEFAULT 0,
      position INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT,
      FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE
    )`),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_boards_status ON boards(status)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_items_board_pos ON items(board_id, position)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_items_type ON items(type)'),
  ]);
}
