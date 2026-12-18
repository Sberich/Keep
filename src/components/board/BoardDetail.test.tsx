// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { BoardDetail } from './BoardDetail';
import type { Board, Item } from '../../lib/types';

afterEach(() => cleanup());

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
});
