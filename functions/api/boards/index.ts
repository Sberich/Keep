import { json, mapBoardRow, type BoardRow, type Env } from '../_lib/db';
import { validateBoardInput } from '../_lib/validate';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const res = await env.DB.prepare('SELECT * FROM boards ORDER BY pinned DESC, updated_at DESC').all();
  const boards = ((res.results ?? []) as unknown as BoardRow[]).map(mapBoardRow);
  return json({ boards });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const parsed = validateBoardInput(body);
  if (!parsed.ok) {
    return json({ error: parsed.error }, 400);
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const d = parsed.data;

  await env.DB.prepare(
    `INSERT INTO boards (id, title, icon, color, cover_url, status, pinned, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(id, d.title, d.icon, d.color, d.coverUrl ?? null, d.status, d.pinned ? 1 : 0, now, now)
    .run();

  const row = await env.DB.prepare('SELECT * FROM boards WHERE id = ?').bind(id).first<BoardRow>();
  return json({ board: mapBoardRow(row!) }, 201);
};
