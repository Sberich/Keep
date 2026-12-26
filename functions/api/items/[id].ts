import { safeUrl } from '../../../src/lib/detect';
import { dbErrorResponse, json, mapItemRow, type Env, type ItemRow } from '../_lib/db';
import { parseJsonObject } from '../_lib/validate';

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
    const existing = await env.DB.prepare('SELECT * FROM items WHERE id = ?').bind(id).first<ItemRow>();
    if (!existing) return json({ error: 'Item not found' }, 404);

    const title =
      typeof patch.title === 'string' && patch.title.trim()
        ? patch.title.trim().slice(0, 240)
        : existing.title;
    const maxContentChars =
      existing.type === 'file' &&
      typeof patch.content === 'string' &&
      /^data:[^;,]+;base64,/i.test(patch.content)
        ? 250_000
        : 20_000;
    const content =
      typeof patch.content === 'string' ? patch.content.slice(0, maxContentChars) : existing.content;
    const url = typeof patch.url === 'string' ? (safeUrl(patch.url) ?? null) : existing.url;
    const done = typeof patch.done === 'boolean' ? (patch.done ? 1 : 0) : existing.done;
    const boardId =
      typeof patch.boardId === 'string' && patch.boardId.trim() ? patch.boardId.trim() : existing.board_id;
    const position =
      typeof patch.position === 'number' && Number.isFinite(patch.position)
        ? Math.floor(patch.position)
        : existing.position;
    const now = new Date().toISOString();

    const stmts: D1PreparedStatement[] = [
      env.DB.prepare(
        `UPDATE items
         SET board_id = ?, title = ?, url = ?, content = ?, done = ?, position = ?, updated_at = ?
         WHERE id = ?`,
      ).bind(boardId, title, url, content, done, position, now, id),
      env.DB.prepare('UPDATE boards SET updated_at = ? WHERE id = ?').bind(now, boardId),
    ];
    if (boardId !== existing.board_id) {
      stmts.push(env.DB.prepare('UPDATE boards SET updated_at = ? WHERE id = ?').bind(now, existing.board_id));
    }

    await env.DB.batch(stmts);

    const updated = await env.DB.prepare('SELECT * FROM items WHERE id = ?').bind(id).first<ItemRow>();
    if (!updated) return json({ error: 'Item not found' }, 404);
    return json({ item: mapItemRow(updated) });
  } catch (err) {
    return dbErrorResponse(err, env);
  }
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, env }) => {
  const id = String(params.id || '');
  try {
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
  } catch (err) {
    return dbErrorResponse(err, env);
  }
};
