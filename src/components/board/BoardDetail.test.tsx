// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { BoardDetail } from './BoardDetail';
import type { Board, Item } from '../../lib/types';

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

const activeBoard: Board = {
  id: 'b-active',
  title: 'Reading',
  icon: 'bookmark',
  color: '#4A6B41',
  status: 'active',
  pinned: false,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-02T00:00:00Z',
};

const trashedBoard: Board = {
  id: 'b-trash',
  title: 'Old Notes',
  icon: 'folder',
  color: '#4A6B41',
  status: 'trashed',
  pinned: false,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

const sampleItems: Item[] = [
  {
    id: 'i1',
    boardId: 'b-trash',
    type: 'task',
    title: 'Old task',
    done: false,
    position: 0,
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
  },
];

describe('BoardDetail', () => {
  it('hides quick-add form and disables editing when board is trashed', () => {
    const { queryByPlaceholderText, getByText } = render(
      <BoardDetail
        board={trashedBoard}
        items={sampleItems}
        onClose={vi.fn()}
        onToggleTask={vi.fn()}
        onDeleteItem={vi.fn()}
        onQuickSave={vi.fn()}
      />,
    );

    expect(queryByPlaceholderText(/วางลิงก์/)).toBeNull();
    expect(getByText(/อยู่ในถังขยะ/)).toBeTruthy();
  });

  it('toggles item sort order between newest-first and oldest-first', () => {
    const items: Item[] = [
      {
        id: 'old',
        boardId: 'b-active',
        type: 'note',
        title: 'First note (old)',
        done: false,
        position: 0,
        createdAt: '2026-12-01T10:00:00Z',
        updatedAt: '2026-12-01T10:00:00Z',
      },
      {
        id: 'new',
        boardId: 'b-active',
        type: 'note',
        title: 'Second note (new)',
        done: false,
        position: 1,
        createdAt: '2026-12-10T10:00:00Z',
        updatedAt: '2026-12-10T10:00:00Z',
      },
    ];

    const { getByRole, getAllByTestId } = render(
      <BoardDetail
        board={activeBoard}
        items={items}
        onClose={vi.fn()}
        onToggleTask={vi.fn()}
        onDeleteItem={vi.fn()}
        onQuickSave={vi.fn()}
      />,
    );

    // Default: newest first
    expect(getAllByTestId('board-item-title').map((el) => el.textContent)).toEqual([
      'Second note (new)',
      'First note (old)',
    ]);

    // Toggle to oldest first
    fireEvent.click(getByRole('button', { name: /เรียงลำดับ/ }));
    expect(getAllByTestId('board-item-title').map((el) => el.textContent)).toEqual([
      'First note (old)',
      'Second note (new)',
    ]);
  });
});
