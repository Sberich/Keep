import { describe, it, expect } from 'vitest';
import { detectInput, safeUrl } from './detect';

describe('safeUrl', () => {
  it('accepts http and https urls', () => {
    expect(safeUrl('https://example.com/a?b=1')).toBe('https://example.com/a?b=1');
    expect(safeUrl('http://localhost:5173')).toBe('http://localhost:5173');
  });

  it('rejects javascript: and data:text/html urls', () => {
    expect(safeUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeUrl('JAVASCRIPT:void(0)')).toBeUndefined();
    expect(safeUrl('data:text/html,<script>alert(1)</script>')).toBeUndefined();
  });
});

describe('detectInput', () => {
  it('detects youtube, vimeo, and facebook reels/watch as video', () => {
    const yt = detectInput('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(yt.type).toBe('video');
    expect(yt.url).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(yt.thumbUrl).toBe('https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg');

    const short = detectInput('https://youtu.be/abc123');
    expect(short.type).toBe('video');
    expect(short.thumbUrl).toBe('https://i.ytimg.com/vi/abc123/hqdefault.jpg');

    const vimeo = detectInput('https://vimeo.com/123456');
    expect(vimeo.type).toBe('video');

    const fbReel = detectInput('https://www.facebook.com/reel/987654321');
    expect(fbReel.type).toBe('video');

    const fbWatch = detectInput('https://fb.watch/xyz123/');
    expect(fbWatch.type).toBe('video');
  });

  it('detects image urls as image', () => {
    const img = detectInput('https://images.unsplash.com/photo-123.webp?w=800');
    expect(img.type).toBe('image');
    expect(img.url).toBe('https://images.unsplash.com/photo-123.webp?w=800');
  });

  it('detects generic https url as link', () => {
    const link = detectInput('https://developers.cloudflare.com/d1/');
    expect(link.type).toBe('link');
    expect(link.url).toBe('https://developers.cloudflare.com/d1/');
    expect(link.title).toContain('developers.cloudflare.com');
  });

  it('detects markdown checkbox syntax as task', () => {
    expect(detectInput('[ ] buy milk')).toEqual({
      type: 'task',
      title: 'buy milk',
    });
    expect(detectInput('- [ ] เตรียมสไลด์ประชุม')).toEqual({
      type: 'task',
      title: 'เตรียมสไลด์ประชุม',
    });
  });

  it('treats plain text as note', () => {
    const note = detectInput('ไอเดียทำแอปจดบันทึก\nรายละเอียดเพิ่มเติม');
    expect(note.type).toBe('note');
    expect(note.title).toBe('ไอเดียทำแอปจดบันทึก');
    expect(note.content).toBe('ไอเดียทำแอปจดบันทึก\nรายละเอียดเพิ่มเติม');
  });

  it('downgrades unsafe javascript: and data:text/html strings to note without url', () => {
    const js = detectInput('javascript:alert(1)');
    expect(js.type).toBe('note');
    expect(js.url).toBeUndefined();

    const data = detectInput('data:text/html,<script>alert(1)</script>');
    expect(data.type).toBe('note');
    expect(data.url).toBeUndefined();
  });
});
