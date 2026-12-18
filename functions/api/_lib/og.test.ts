import { describe, it, expect } from 'vitest';
import { parseOpenGraph } from './og';

describe('parseOpenGraph', () => {
  it('extracts og:title, og:description, and decodes &amp; in og:image regardless of attribute order', () => {
    const html = `
      <html><head>
        <meta content="QuantCorner — Position Sizing" property="og:title" />
        <meta property="og:description" content="Sizes every position to your max loss" />
        <meta content="https://scontent.fbkk.fna.fbcdn.net/v/t1.jpg?a=1&amp;b=2" property="og:image" />
      </head></html>
    `;
    const og = parseOpenGraph(html, 'https://www.facebook.com/reel/123');
    expect(og.title).toBe('QuantCorner — Position Sizing');
    expect(og.description).toBe('Sizes every position to your max loss');
    expect(og.image).toBe('https://scontent.fbkk.fna.fbcdn.net/v/t1.jpg?a=1&b=2');
  });

  it('resolves relative og:image against base url and falls back to twitter:image', () => {
    const html = `
      <html><head>
        <title>GitHub Repo</title>
        <meta name="twitter:image" content="/assets/preview.png" />
      </head></html>
    `;
    const og = parseOpenGraph(html, 'https://github.com/Sberich/Keep');
    expect(og.title).toBe('GitHub Repo');
    expect(og.image).toBe('https://github.com/assets/preview.png');
  });
});
