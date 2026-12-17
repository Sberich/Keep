import { describe, it, expect } from 'vitest';
import { searchAll } from './search';
import type { Board, Item } from './types';

const boards: Board[] = [
  {
    id: 'b1',
    title: 'Travel – ญี่ปุ่น เที่ยว japan',
    icon: 'plane',
    color: '#7C3AED',
    status: 'active',
    pinned: false,
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
  },
  {
    id: 'b2',
    title: 'Work Project',
    icon: 'briefcase',
    color: '#2563EB',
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
    title: 'แพลนเที่ยวโตเกียว 5 วัน',
    url: 'https://example.com/tokyo',
    done: false,
    position: 0,
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
  },
  {
    id: 'i2',
    boardId: 'b2',
    type: 'task',
    title: 'Design UI Mockup',
    done: true,
    position: 0,
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
  },
];

describe('searchAll', () => {
  it('matches Thai and mixed-case English tokens', () => {
    expect(searchAll('เที่ยว', boards, items).boards.map((b) => b.id)).toEqual(['b1']);
    expect(searchAll('JAPAN', boards, items).boards.map((b) => b.id)).toEqual(['b1']);
    expect(searchAll('เที่ยว', boards, items).items.map((i) => i.id)).toEqual(['i1']);
  });

  it('requires all whitespace-separated tokens to match (AND)', () => {
    expect(searchAll('japan เที่ยว', boards, items).boards.map((b) => b.id)).toEqual(['b1']);
    expect(searchAll('japan missing', boards, items).boards).toEqual([]);
  });

  it('returns all boards and items for blank query', () => {
    const res = searchAll('   ', boards, items);
    expect(res.boards).toHaveLength(2);
    expect(res.items).toHaveLength(2);
  });
});
