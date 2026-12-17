import { describe, it, expect } from 'vitest';
import {
  validateItemInput,
  validateBoardInput,
  isSafeFetchUrl,
  parseJsonObject,
  isValidIcon,
} from './validate';

describe('validateItemInput', () => {
  it('accepts valid item and preserves https url', () => {
    const res = validateItemInput({
      boardId: 'b1',
      type: 'link',
      title: 'Cloudflare D1',
      url: 'https://developers.cloudflare.com/d1/',
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.url).toBe('https://developers.cloudflare.com/d1/');
    }
  });

  it('rejects unknown item type', () => {
    const res = validateItemInput({
      boardId: 'b1',
      type: 'script' as never,
      title: 'Bad',
    });
    expect(res.ok).toBe(false);
  });

  it('strips unsafe javascript: url and rejects svg or oversized data:image urls', () => {
    const res = validateItemInput({
      boardId: 'b1',
      type: 'link',
      title: 'Click me',
      url: 'javascript:alert(1)',
      thumbUrl: 'data:image/svg+xml,<svg onload=alert(1)>',
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.url).toBeUndefined();
      expect(res.data.thumbUrl).toBeUndefined();
    }

    const huge = `data:image/webp;base64,${'A'.repeat(600_000)}`;
    const resHuge = validateItemInput({
      boardId: 'b1',
      type: 'image',
      title: 'Huge',
      thumbUrl: huge,
    });
    expect(resHuge.ok).toBe(true);
    if (resHuge.ok) {
      expect(resHuge.data.thumbUrl).toBeUndefined();
    }
  });
});

describe('validateBoardInput', () => {
  it('requires non-empty title', () => {
    expect(validateBoardInput({ title: '  ' }).ok).toBe(false);
    expect(validateBoardInput({ title: 'Work Project' }).ok).toBe(true);
  });

  it('validates icon whitelist', () => {
    expect(isValidIcon('gamepad')).toBe(true);
    expect(isValidIcon('not-an-icon')).toBe(false);
  });
});

describe('security helpers', () => {
  it('blocks private/loopback/metadata hosts from server-side OG fetch', () => {
    expect(isSafeFetchUrl('https://developers.cloudflare.com/d1/')).toBe(true);
    expect(isSafeFetchUrl('http://localhost:8787/secret')).toBe(false);
    expect(isSafeFetchUrl('http://127.0.0.1/admin')).toBe(false);
    expect(isSafeFetchUrl('http://169.254.169.254/latest/meta-data')).toBe(false);
    expect(isSafeFetchUrl('http://10.0.0.1/internal')).toBe(false);
    expect(isSafeFetchUrl('http://192.168.1.5/')).toBe(false);
    expect(isSafeFetchUrl('http://[::1]/')).toBe(false);
  });

  it('rejects null and primitive JSON bodies', () => {
    expect(parseJsonObject(null)).toBeNull();
    expect(parseJsonObject('hello')).toBeNull();
    expect(parseJsonObject([1, 2])).toBeNull();
    expect(parseJsonObject({ a: 1 })).toEqual({ a: 1 });
  });
});
