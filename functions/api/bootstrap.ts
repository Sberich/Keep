import {
  classifyDbError,
  dbErrorResponse,
  ensureSchema,
  json,
  mapBoardRow,
  mapItemRow,
  type BoardRow,
  type Env,
  type ItemRow,
} from './_lib/db';

async function loadBootstrap(db: D1Database) {
  const [boardsRes, itemsRes] = await db.batch([
    db.prepare('SELECT * FROM boards ORDER BY pinned DESC, updated_at DESC'),
    db.prepare('SELECT * FROM items WHERE deleted_at IS NULL ORDER BY position ASC, created_at ASC'),
  ]);
  const boards = ((boardsRes.results ?? []) as unknown as BoardRow[]).map(mapBoardRow);
  const items = ((itemsRes.results ?? []) as unknown as ItemRow[]).map(mapItemRow);
  return { boards, items };
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!env?.DB) {
    return dbErrorResponse(new Error('DB binding missing'), env);
  }
  try {
    return json(await loadBootstrap(env.DB));
  } catch (err) {
    const info = classifyDbError(err, true);
    if (info.code === 'missing_table') {
      try {
        await ensureSchema(env.DB);
        return json(await loadBootstrap(env.DB));
      } catch (initErr) {
        return dbErrorResponse(initErr, env);
      }
    }
    return dbErrorResponse(err, env);
  }
};
