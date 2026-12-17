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
