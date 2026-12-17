import { json, mapItemRow, type Env, type ItemRow } from '../_lib/db';
import { validateItemInput } from '../_lib/validate';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const boardId = url.searchParams.get('boardId');

  const stmt = boardId
    ? env.DB.prepare(
        'SELECT * FROM items WHERE board_id = ? AND deleted_at IS NULL ORDER BY position ASC, created_at ASC',
      ).bind(boardId)
    : env.DB.prepare('SELECT * FROM items WHERE deleted_at IS NULL ORDER BY position ASC, created_at ASC');

  const res = await stmt.all();
  const items = ((res.results ?? []) as unknown as ItemRow[]).map(mapItemRow);
  return json({ items });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const parsed = validateItemInput(body);
  if (!parsed.ok) return json({ error: parsed.error }, 400);

  const d = parsed.data;
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const maxPos = await env.DB.prepare(
    'SELECT COALESCE(MAX(position), -1) as max_pos FROM items WHERE board_id = ?',
  )
    .bind(d.boardId)
    .first<{ max_pos: number }>();
  const position = (maxPos?.max_pos ?? -1) + 1;

  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO items (id, board_id, type, title, url, content, thumb_url, duration, size_bytes, done, position, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      id,
      d.boardId,
      d.type,
      d.title,
      d.url ?? null,
      d.content ?? null,
      d.thumbUrl ?? null,
      d.duration ?? null,
      d.sizeBytes,
      d.done ? 1 : 0,
      position,
      now,
      now,
    ),
    env.DB.prepare('UPDATE boards SET updated_at = ? WHERE id = ?').bind(now, d.boardId),
  ]);

  const row = await env.DB.prepare('SELECT * FROM items WHERE id = ?').bind(id).first<ItemRow>();
  return json({ item: mapItemRow(row!) }, 201);
};
