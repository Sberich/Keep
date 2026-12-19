import { describe, it, expect } from 'vitest';
import { serializeBackup, parseBackup } from './backup';
import type { Board, Item } from './types';

const boards: Board[] = [
  {
    id: 'b1',
    title: 'Work',
    icon: 'briefcase',
    color: '#4A6B41',
    status: 'active',
    pinned: false,
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
  },
];

const items: Item[] = [
  {
    id: 'i1',
    boardId: 'b1',
    type: 'link',
    title: 'Keep Docs',
    url: 'https://example.com',
    done: false,
    position: 0,
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
  },
];

describe('backup', () => {
  it('round-trips valid boards and items', () => {
    const json = serializeBackup(boards, items);
    const parsed = parseBackup(json);
    expect(parsed.boards).toHaveLength(1);
    expect(parsed.boards[0].title).toBe('Work');
    expect(parsed.items).toHaveLength(1);
    expect(parsed.items[0].url).toBe('https://example.com');
  });

  it('strips unsafe javascript: urls during import', () => {
    const raw = JSON.stringify({
      version: 1,
      boards,
      items: [{ ...items[0], url: 'javascript:alert(1)' }],
    });
    const parsed = parseBackup(raw);
    expect(parsed.items[0].url).toBeUndefined();
  });

  it('throws on invalid JSON or missing arrays', () => {
    expect(() => parseBackup('not json')).toThrow();
    expect(() => parseBackup(JSON.stringify({ hello: 'world' }))).toThrow();
  });
});
