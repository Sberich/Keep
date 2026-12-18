import { safeUrl } from '../../../src/lib/detect';

export interface OpenGraphData {
  title?: string;
  description?: string;
  image?: string;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)));
}

function extractMeta(html: string, keys: string[]): string | undefined {
  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of metaTags) {
    const attrKey =
      tag.match(/\b(?:property|name)\s*=\s*(?:"([^"]+)"|'([^']+)')/i)?.[1] ??
      tag.match(/\b(?:property|name)\s*=\s*(?:"([^"]+)"|'([^']+)')/i)?.[2];
    if (!attrKey || !keys.includes(attrKey.toLowerCase())) continue;
    const contentMatch = tag.match(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const val = contentMatch?.[1] ?? contentMatch?.[2];
    if (val && val.trim()) {
      return decodeHtmlEntities(val.trim());
    }
  }
  return undefined;
}

export function parseOpenGraph(html: string, baseUrl: string): OpenGraphData {
  const ogTitle =
    extractMeta(html, ['og:title', 'twitter:title']) ??
    (() => {
      const m = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1];
      return m ? decodeHtmlEntities(m.trim()) : undefined;
    })();

  const ogDesc = extractMeta(html, ['og:description', 'twitter:description', 'description']);
  const rawImage = extractMeta(html, ['og:image', 'og:image:secure_url', 'twitter:image']);

  let image: string | undefined;
  if (rawImage) {
    try {
      const resolved = new URL(rawImage, baseUrl).href;
      image = safeUrl(resolved);
    } catch {
      image = undefined;
    }
  }

  return {
    title: ogTitle?.slice(0, 200),
    description: ogDesc?.slice(0, 300),
    image,
  };
}
