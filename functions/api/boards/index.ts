import { dbErrorResponse, json, mapBoardRow, type BoardRow, type Env } from '../_lib/db';
import { parseJsonObject, validateBoardInput } from '../_lib/validate';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const res = await env.DB.prepare('SELECT * FROM boards ORDER BY pinned DESC, updated_at DESC').all();
    const boards = ((res.results ?? []) as unknown as BoardRow[]).map(mapBoardRow);
    return json({ boards });
  } catch (err) {
    return dbErrorResponse(err, env);
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: Record<string, unknown> | null;
  try {
    body = parseJsonObject(await request.json());
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }
  if (!body) return json({ error: 'Expected JSON object' }, 400);

  const parsed = validateBoardInput(body);
  if (!parsed.ok) {
    return json({ error: parsed.error }, 400);
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const d = parsed.data;

  try {
    await env.DB.prepare(
      `INSERT INTO boards (id, title, icon, color, cover_url, status, pinned, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(id, d.title, d.icon, d.color, d.coverUrl ?? null, d.status, d.pinned ? 1 : 0, now, now)
      .run();

    const row = await env.DB.prepare('SELECT * FROM boards WHERE id = ?').bind(id).first<BoardRow>();
    if (!row) return json({ error: 'Board creation failed' }, 500);
    return json({ board: mapBoardRow(row) }, 201);
  } catch (err) {
    return dbErrorResponse(err, env);
  }
};
