import { dbErrorResponse, json, mapBoardRow, type BoardRow, type Env } from '../_lib/db';
import { isValidIcon, parseJsonObject, sanitizeImageUrl } from '../_lib/validate';

export const onRequestPatch: PagesFunction<Env> = async ({ params, request, env }) => {
  const id = String(params.id || '');
  let patch: Record<string, unknown> | null;
  try {
    patch = parseJsonObject(await request.json());
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }
  if (!patch) return json({ error: 'Expected JSON object' }, 400);

  try {
    const existing = await env.DB.prepare('SELECT * FROM boards WHERE id = ?').bind(id).first<BoardRow>();
    if (!existing) return json({ error: 'Board not found' }, 404);

    const title =
      typeof patch.title === 'string' && patch.title.trim()
        ? patch.title.trim().slice(0, 120)
        : existing.title;
    const icon = isValidIcon(patch.icon) ? patch.icon : existing.icon;
    const color =
      typeof patch.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(patch.color)
        ? patch.color
        : existing.color;
    const status =
      patch.status === 'active' || patch.status === 'archived' || patch.status === 'trashed'
        ? patch.status
        : existing.status;
    const pinned = typeof patch.pinned === 'boolean' ? (patch.pinned ? 1 : 0) : existing.pinned;
    const coverUrl =
      patch.coverUrl === null
        ? null
        : patch.coverUrl !== undefined
          ? (sanitizeImageUrl(patch.coverUrl) ?? existing.cover_url)
          : existing.cover_url;

    const now = new Date().toISOString();

    await env.DB.prepare(
      `UPDATE boards
       SET title = ?, icon = ?, color = ?, cover_url = ?, status = ?, pinned = ?, updated_at = ?
       WHERE id = ?`,
    )
      .bind(title, icon, color, coverUrl, status, pinned, now, id)
      .run();

    const updated = await env.DB.prepare('SELECT * FROM boards WHERE id = ?').bind(id).first<BoardRow>();
    if (!updated) return json({ error: 'Board not found' }, 404);
    return json({ board: mapBoardRow(updated) });
  } catch (err) {
    return dbErrorResponse(err, env);
  }
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, env }) => {
  const id = String(params.id || '');
  try {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM items WHERE board_id = ?').bind(id),
      env.DB.prepare('DELETE FROM boards WHERE id = ?').bind(id),
    ]);
    return json({ ok: true });
  } catch (err) {
    return dbErrorResponse(err, env);
  }
};
