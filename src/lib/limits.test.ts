import { describe, it, expect } from 'vitest';
import { uploadDecision } from './limits';

describe('uploadDecision', () => {
  it('compresses images regardless of size', () => {
    expect(uploadDecision({ type: 'image/png', size: 8_000_000 })).toBe('compress');
    expect(uploadDecision({ type: 'image/webp', size: 120_000 })).toBe('compress');
  });

  it('stores small non-image files up to 150 KB inline', () => {
    expect(uploadDecision({ type: 'application/zip', size: 100_000 })).toBe('inline');
    expect(uploadDecision({ type: 'text/plain', size: 5_000 })).toBe('inline');
  });

  it('stores metadata for non-image files between 150 KB and 1 MB', () => {
    expect(uploadDecision({ type: 'application/pdf', size: 500_000 })).toBe('meta');
  });

  it('rejects non-image files over 1 MB', () => {
    expect(uploadDecision({ type: 'application/zip', size: 2_000_000 })).toBe('reject');
  });
});
