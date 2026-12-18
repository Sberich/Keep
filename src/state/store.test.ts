// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useKeepStore } from './useKeepStore';
import { UnauthorizedError, type Repository } from '../data/repository';
import type { Board, Item } from '../lib/types';

const sampleBoard: Board = {
  id: 'b1',
  title: 'Work Project',
  icon: 'briefcase',
  color: '#7C3AED',
  status: 'active',
  pinned: false,
  createdAt: '2026-12-17T00:00:00Z',
  updatedAt: '2026-12-17T00:00:00Z',
};

const sampleTask: Item = {
  id: 'i1',
  boardId: 'b1',
  type: 'task',
  title: 'Design UI Mockup',
  done: false,
  position: 0,
  createdAt: '2026-12-17T00:00:00Z',
  updatedAt: '2026-12-17T00:00:00Z',
};

function makeFakeRepo(overrides: Partial<Repository> = {}): Repository {
  return {
    bootstrap: vi.fn().mockResolvedValue({ boards: [sampleBoard], items: [sampleTask] }),
    login: vi.fn().mockResolvedValue(undefined),
    logout: vi.fn().mockResolvedValue(undefined),
    createBoard: vi.fn().mockResolvedValue(sampleBoard),
    updateBoard: vi.fn().mockResolvedValue(sampleBoard),
    deleteBoard: vi.fn().mockResolvedValue(undefined),
    createItem: vi.fn().mockResolvedValue(sampleTask),
    updateItem: vi.fn().mockResolvedValue({ ...sampleTask, done: true, updatedAt: '2026-12-18T00:00:00Z' }),
    deleteItem: vi.fn().mockResolvedValue(undefined),
    save: vi.fn().mockResolvedValue(sampleTask),
    ...overrides,
  };
}

describe('useKeepStore', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('rolls back optimistic task toggle and sets error toast on failure', async () => {
    const repo = makeFakeRepo({
      updateItem: vi.fn().mockRejectedValue(new Error('Network down')),
    });

    const { result } = renderHook(() => useKeepStore(repo));
    await waitFor(() => expect(result.current.status).toBe('ready'));

    await act(async () => {
      await result.current.actions.toggleTask('i1');
    });

    expect(result.current.items[0].done).toBe(false);
    expect(result.current.toast?.tone).toBe('error');
  });

  it('switches status to unauth when bootstrap throws UnauthorizedError', async () => {
    const repo = makeFakeRepo({
      bootstrap: vi.fn().mockRejectedValue(new UnauthorizedError()),
    });

    const { result } = renderHook(() => useKeepStore(repo));
    await waitFor(() => expect(result.current.status).toBe('unauth'));
  });

  it('refreshes parent board updatedAt when an item is toggled', async () => {
    const repo = makeFakeRepo();
    const { result } = renderHook(() => useKeepStore(repo));
    await waitFor(() => expect(result.current.status).toBe('ready'));

    const before = result.current.boards[0].updatedAt;
    await act(async () => {
      await result.current.actions.toggleTask('i1');
    });

    expect(result.current.boards[0].updatedAt > before).toBe(true);
  });
});
