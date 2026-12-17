import { detectInput, safeUrl } from '../../src/lib/detect';
import { json, mapItemRow, type Env, type ItemRow } from './_lib/db';

async function fetchOpenGraph(url: string): Promise<{ title?: string; image?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'KeepBookmarkBot/1.0' },
    });
    if (!res.ok) return {};
    const html = (await res.text()).slice(0, 65_536);

    const ogTitle =
      html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1] ??
      html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1];
    const ogImage = html.match(
      /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    )?.[1];

    return {
      title: ogTitle?.trim().slice(0, 200),
      image: ogImage ? safeUrl(ogImage) : undefined,
    };
  } catch {
    return {};
  } finally {
    clearTimeout(timer);
  }
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: { raw?: string; boardId?: string };
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const raw = typeof body.raw === 'string' ? body.raw.trim() : '';
  const boardId = typeof body.boardId === 'string' ? body.boardId.trim() : '';
  if (!raw || !boardId) {
    return json({ error: 'raw and boardId are required' }, 400);
  }

  const detected = detectInput(raw);
  let title = detected.title;
  let thumbUrl: string | undefined = detected.type === 'image' ? detected.url : undefined;

  if ((detected.type === 'link' || detected.type === 'video') && detected.url) {
    const og = await fetchOpenGraph(detected.url);
    if (og.title) title = og.title;
    if (og.image) thumbUrl = og.image;
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const maxPos = await env.DB.prepare(
    'SELECT COALESCE(MAX(position), -1) as max_pos FROM items WHERE board_id = ?',
  )
    .bind(boardId)
    .first<{ max_pos: number }>();
  const position = (maxPos?.max_pos ?? -1) + 1;

  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO items (id, board_id, type, title, url, content, thumb_url, size_bytes, done, position, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
    ).bind(
      id,
      boardId,
      detected.type,
      title,
      detected.url ?? null,
      detected.content ?? null,
      thumbUrl ?? null,
      new TextEncoder().encode(raw).length,
      position,
      now,
      now,
    ),
    env.DB.prepare('UPDATE boards SET updated_at = ? WHERE id = ?').bind(now, boardId),
  ]);

  const row = await env.DB.prepare('SELECT * FROM items WHERE id = ?').bind(id).first<ItemRow>();
  return json({ item: mapItemRow(row!) }, 201);
};
