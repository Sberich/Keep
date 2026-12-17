import { json, mapBoardRow, type BoardRow, type Env } from '../_lib/db';
import { safeUrl } from '../../../src/lib/detect';

export const onRequestPatch: PagesFunction<Env> = async ({ params, request, env }) => {
  const id = String(params.id || '');
  const existing = await env.DB.prepare('SELECT * FROM boards WHERE id = ?').bind(id).first<BoardRow>();
  if (!existing) return json({ error: 'Board not found' }, 404);

  let patch: Record<string, unknown>;
  try {
    patch = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const title =
    typeof patch.title === 'string' && patch.title.trim()
      ? patch.title.trim().slice(0, 120)
      : existing.title;
  const icon = typeof patch.icon === 'string' ? patch.icon : existing.icon;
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
      : typeof patch.coverUrl === 'string' &&
          (patch.coverUrl.startsWith('data:image/') || safeUrl(patch.coverUrl))
        ? patch.coverUrl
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
  return json({ board: mapBoardRow(updated!) });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, env }) => {
  const id = String(params.id || '');
  await env.DB.prepare('DELETE FROM items WHERE board_id = ?').bind(id).run();
  await env.DB.prepare('DELETE FROM boards WHERE id = ?').bind(id).run();
  return json({ ok: true });
};
