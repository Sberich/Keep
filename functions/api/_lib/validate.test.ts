import { describe, it, expect } from 'vitest';
import { validateItemInput, validateBoardInput } from './validate';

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

  it('strips unsafe javascript: url', () => {
    const res = validateItemInput({
      boardId: 'b1',
      type: 'link',
      title: 'Click me',
      url: 'javascript:alert(1)',
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.url).toBeUndefined();
    }
  });
});

describe('validateBoardInput', () => {
  it('requires non-empty title', () => {
    expect(validateBoardInput({ title: '  ' }).ok).toBe(false);
    expect(validateBoardInput({ title: 'Work Project' }).ok).toBe(true);
  });
});
