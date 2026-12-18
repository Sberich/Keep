import { describe, it, expect } from 'vitest';
import { classifyDbError } from './db';

describe('classifyDbError', () => {
  it('identifies missing DB binding', () => {
    const res = classifyDbError(new Error("Cannot read properties of undefined (reading 'batch')"), false);
    expect(res.status).toBe(503);
    expect(res.message).toContain('DB');
  });

  it('identifies missing table error', () => {
    const res = classifyDbError(new Error('D1_ERROR: no such table: boards'), true);
    expect(res.code).toBe('missing_table');
  });

  it('returns safe message for unknown D1 errors', () => {
    const res = classifyDbError(new Error('D1_ERROR: SQLITE_BUSY'), true);
    expect(res.status).toBe(500);
    expect(res.message).toContain('SQLITE_BUSY');
  });
});
