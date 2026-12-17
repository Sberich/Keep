import { json, mapItemRow, type Env, type ItemRow } from '../_lib/db';
import { safeUrl } from '../../../src/lib/detect';

export const onRequestPatch: PagesFunction<Env> = async ({ params, request, env }) => {
  const id = String(params.id || '');
  const existing = await env.DB.prepare('SELECT * FROM items WHERE id = ?').bind(id).first<ItemRow>();
  if (!existing) return json({ error: 'Item not found' }, 404);

  let patch: Record<string, unknown>;
  try {
    patch = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const title =
    typeof patch.title === 'string' && patch.title.trim()
      ? patch.title.trim().slice(0, 240)
      : existing.title;
  const content =
    typeof patch.content === 'string' ? patch.content.slice(0, 20_000) : existing.content;
  const url =
    typeof patch.url === 'string' ? (safeUrl(patch.url) ?? null) : existing.url;
  const done = typeof patch.done === 'boolean' ? (patch.done ? 1 : 0) : existing.done;
  const boardId =
    typeof patch.boardId === 'string' && patch.boardId.trim() ? patch.boardId.trim() : existing.board_id;
  const position = typeof patch.position === 'number' ? patch.position : existing.position;
  const now = new Date().toISOString();

  await env.DB.batch([
    env.DB.prepare(
      `UPDATE items
       SET board_id = ?, title = ?, url = ?, content = ?, done = ?, position = ?, updated_at = ?
       WHERE id = ?`,
    ).bind(boardId, title, url, content, done, position, now, id),
    env.DB.prepare('UPDATE boards SET updated_at = ? WHERE id = ?').bind(now, boardId),
  ]);

  const updated = await env.DB.prepare('SELECT * FROM items WHERE id = ?').bind(id).first<ItemRow>();
  return json({ item: mapItemRow(updated!) });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, env }) => {
  const id = String(params.id || '');
  const existing = await env.DB.prepare('SELECT board_id FROM items WHERE id = ?')
    .bind(id)
    .first<{ board_id: string }>();
  if (existing) {
    const now = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare('DELETE FROM items WHERE id = ?').bind(id),
      env.DB.prepare('UPDATE boards SET updated_at = ? WHERE id = ?').bind(now, existing.board_id),
    ]);
  }
  return json({ ok: true });
};
