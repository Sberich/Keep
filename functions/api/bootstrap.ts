import { json, mapBoardRow, mapItemRow, type BoardRow, type Env, type ItemRow } from './_lib/db';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const [boardsRes, itemsRes] = await env.DB.batch([
      env.DB.prepare('SELECT * FROM boards ORDER BY pinned DESC, updated_at DESC'),
      env.DB.prepare('SELECT * FROM items WHERE deleted_at IS NULL ORDER BY position ASC, created_at ASC'),
    ]);

    const boards = ((boardsRes.results ?? []) as unknown as BoardRow[]).map(mapBoardRow);
    const items = ((itemsRes.results ?? []) as unknown as ItemRow[]).map(mapItemRow);

    return json({ boards, items });
  } catch {
    return json({ error: 'Database error' }, 500);
  }
};
