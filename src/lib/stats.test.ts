import { describe, it, expect } from 'vitest';
import { countByType, boardProgress, dashboardStats } from './stats';
import { formatBytes, timeAgo } from './format';
import type { Board, Item } from './types';

const mkItem = (overrides: Partial<Item>): Item => ({
  id: 'i',
  boardId: 'b1',
  type: 'task',
  title: 'T',
  done: false,
  position: 0,
  createdAt: '2026-12-17T00:00:00Z',
  updatedAt: '2026-12-17T00:00:00Z',
  ...overrides,
});

describe('stats', () => {
  it('calculates board progress as rounded percentage of done tasks', () => {
    const list = [
      mkItem({ id: '1', type: 'task', done: true }),
      mkItem({ id: '2', type: 'task', done: true }),
      mkItem({ id: '3', type: 'task', done: false }),
      mkItem({ id: '4', type: 'image', done: false }),
    ];
    expect(boardProgress(list)).toBe(67);
    expect(boardProgress([mkItem({ type: 'image' })])).toBe(0);
  });

  it('counts items by type and all', () => {
    const list = [
      mkItem({ type: 'image' }),
      mkItem({ type: 'image' }),
      mkItem({ type: 'video' }),
      mkItem({ type: 'task' }),
    ];
    expect(countByType(list)).toEqual({
      all: 4,
      image: 2,
      video: 1,
      file: 0,
      link: 0,
      note: 0,
      task: 1,
    });
  });

  it('computes dashboard stats against 500 MB quota', () => {
    const boards: Board[] = [
      {
        id: 'b1',
        title: 'A',
        icon: 'folder',
        color: '#7C3AED',
        status: 'active',
        pinned: false,
        createdAt: '',
        updatedAt: '',
      },
      {
        id: 'b2',
        title: 'B',
        icon: 'folder',
        color: '#7C3AED',
        status: 'trashed',
        pinned: false,
        createdAt: '',
        updatedAt: '',
      },
    ];
    const items = [
      mkItem({ id: '1', boardId: 'b1', type: 'task', done: true }),
      mkItem({ id: '2', boardId: 'b1', type: 'file', sizeBytes: 50 * 1024 * 1024 }),
    ];
    const s = dashboardStats(boards, items);
    expect(s.boards).toBe(1);
    expect(s.completed).toBe(1);
    expect(s.usedBytes).toBe(50 * 1024 * 1024);
    expect(s.storagePct).toBe(10);
  });
});

describe('format helpers', () => {
  it('formats bytes cleanly', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(24 * 1024 * 1024)).toBe('24 MB');
  });

  it('formats relative time', () => {
    const now = new Date('2026-12-17T12:00:00Z').getTime();
    expect(timeAgo('2026-12-17T10:00:00Z', now)).toBe('2h ago');
    expect(timeAgo('2026-12-16T12:00:00Z', now)).toBe('1d ago');
    expect(timeAgo('2026-12-17T11:59:30Z', now)).toBe('just now');
  });
});
