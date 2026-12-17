import { detectInput, safeUrl } from '../../src/lib/detect';
import { json, mapItemRow, type Env, type ItemRow } from './_lib/db';
import { isSafeFetchUrl, parseJsonObject } from './_lib/validate';

const MAX_OG_BYTES = 65_536;
const MAX_RAW_CHARS = 20_000;

async function readUpTo(body: ReadableStream<Uint8Array>, maxBytes: number): Promise<string> {
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      const take = value.subarray(0, maxBytes - total);
      chunks.push(take);
      total += take.length;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  const combined = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    combined.set(c, offset);
    offset += c.length;
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(combined);
}

async function fetchOpenGraph(url: string): Promise<{ title?: string; image?: string }> {
  if (!isSafeFetchUrl(url)) return {};
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'manual',
      headers: { 'User-Agent': 'KeepBookmarkBot/1.0' },
    });
    if (!res.ok || !res.body) return {};
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('text/html')) return {};

    const html = await readUpTo(res.body, MAX_OG_BYTES);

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
  let body: Record<string, unknown> | null;
  try {
    body = parseJsonObject(await request.json());
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const raw = typeof body?.raw === 'string' ? body.raw.trim().slice(0, MAX_RAW_CHARS) : '';
  const boardId = typeof body?.boardId === 'string' ? body.boardId.trim() : '';
  if (!raw || !boardId) {
    return json({ error: 'raw and boardId are required' }, 400);
  }

  const detected = detectInput(raw);
  let title = detected.title.slice(0, 240);
  const content = detected.content?.slice(0, MAX_RAW_CHARS);
  let thumbUrl: string | undefined = detected.type === 'image' ? detected.url : undefined;

  if ((detected.type === 'link' || detected.type === 'video') && detected.url) {
    const og = await fetchOpenGraph(detected.url);
    if (og.title) title = og.title.slice(0, 240);
    if (og.image) thumbUrl = og.image;
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  try {
    const boardExists = await env.DB.prepare('SELECT id FROM boards WHERE id = ?')
      .bind(boardId)
      .first<{ id: string }>();
    if (!boardExists) {
      return json({ error: 'Board not found' }, 404);
    }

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
        content ?? null,
        thumbUrl ?? null,
        new TextEncoder().encode(raw).length,
        position,
        now,
        now,
      ),
      env.DB.prepare('UPDATE boards SET updated_at = ? WHERE id = ?').bind(now, boardId),
    ]);

    const row = await env.DB.prepare('SELECT * FROM items WHERE id = ?').bind(id).first<ItemRow>();
    if (!row) return json({ error: 'Item creation failed' }, 500);
    return json({ item: mapItemRow(row) }, 201);
  } catch {
    return json({ error: 'Database error while saving item' }, 500);
  }
};
