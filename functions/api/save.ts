import { detectInput } from '../../src/lib/detect';
import { dbErrorResponse, json, mapItemRow, type Env, type ItemRow } from './_lib/db';
import { parseOpenGraph, type OpenGraphData } from './_lib/og';
import { isSafeFetchUrl, parseJsonObject } from './_lib/validate';

const MAX_OG_BYTES = 131_072; // 128 KB (Facebook/GitHub place OG tags within first 64-128 KB)
const MAX_RAW_CHARS = 20_000;
const MAX_REDIRECTS = 3;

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
  return new TextDecoder('utf-8').decode(combined);
}

async function fetchOpenGraph(startUrl: string): Promise<OpenGraphData> {
  let currentUrl = startUrl;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      if (!isSafeFetchUrl(currentUrl)) return {};
      const res = await fetch(currentUrl, {
        signal: controller.signal,
        redirect: 'manual',
        headers: {
          'User-Agent':
            'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'th,en;q=0.9',
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) return {};
        try {
          currentUrl = new URL(loc, currentUrl).href;
        } catch {
          return {};
        }
        continue;
      }

      if (!res.ok || !res.body) return {};
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('text/html')) return {};

      const html = await readUpTo(res.body, MAX_OG_BYTES);
      return parseOpenGraph(html, currentUrl);
    }
    return {};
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
  let content = detected.content?.slice(0, MAX_RAW_CHARS);
  let thumbUrl: string | undefined = detected.thumbUrl;

  if ((detected.type === 'link' || detected.type === 'video') && detected.url) {
    const og = await fetchOpenGraph(detected.url);
    if (og.title) title = og.title.slice(0, 240);
    if (og.description && !content) content = og.description.slice(0, MAX_RAW_CHARS);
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
  } catch (err) {
    return dbErrorResponse(err, env);
  }
};
