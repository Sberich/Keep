import { describe, it, expect } from 'vitest';
import { uploadDecision } from './limits';

describe('uploadDecision', () => {
  it('compresses images regardless of size', () => {
    expect(uploadDecision({ type: 'image/png', size: 8_000_000 })).toBe('compress');
    expect(uploadDecision({ type: 'image/webp', size: 120_000 })).toBe('compress');
  });

  it('rejects non-image files over 1 MB', () => {
    expect(uploadDecision({ type: 'application/zip', size: 2_000_000 })).toBe('reject');
  });

  it('stores metadata for non-image files up to 1 MB', () => {
    expect(uploadDecision({ type: 'application/pdf', size: 500_000 })).toBe('meta');
  });
});
