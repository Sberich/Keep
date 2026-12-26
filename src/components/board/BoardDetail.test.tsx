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

  it('filters items by type chips when board has multiple item types', () => {
    const items: Item[] = [
      {
        id: 'l1',
        boardId: 'b-active',
        type: 'link',
        title: 'GitHub Repo',
        url: 'https://github.com/Sberich/Keep',
        done: false,
        position: 0,
        createdAt: '2026-12-01T10:00:00Z',
        updatedAt: '2026-12-01T10:00:00Z',
      },
      {
        id: 't1',
        boardId: 'b-active',
        type: 'task',
        title: 'Write docs',
        done: false,
        position: 1,
        createdAt: '2026-12-02T10:00:00Z',
        updatedAt: '2026-12-02T10:00:00Z',
      },
    ];

    const { getByRole, getAllByTestId } = render(
      <BoardDetail
        board={activeBoard}
        allBoards={[activeBoard]}
        items={items}
        onClose={vi.fn()}
        onToggleTask={vi.fn()}
        onDeleteItem={vi.fn()}
        onQuickSave={vi.fn()}
        onUpdateItem={vi.fn()}
      />,
    );

    fireEvent.click(getByRole('button', { name: /^Links/ }));
    expect(getAllByTestId('board-item-title').map((el) => el.textContent)).toEqual(['GitHub Repo']);
  });

  it('allows inline editing title and moving item to another board', async () => {
    const onUpdateItem = vi.fn().mockResolvedValue(undefined);
    const otherBoard: Board = {
      ...activeBoard,
      id: 'b-other',
      title: 'Archive Ideas',
    };
    const items: Item[] = [
      {
        id: 'i-edit',
        boardId: 'b-active',
        type: 'link',
        title: 'Old Title',
        url: 'https://example.com',
        done: false,
        position: 0,
        createdAt: '2026-12-01T10:00:00Z',
        updatedAt: '2026-12-01T10:00:00Z',
      },
    ];

    const { getByRole, getByDisplayValue, getByLabelText } = render(
      <BoardDetail
        board={activeBoard}
        allBoards={[activeBoard, otherBoard]}
        items={items}
        onClose={vi.fn()}
        onToggleTask={vi.fn()}
        onDeleteItem={vi.fn()}
        onQuickSave={vi.fn()}
        onUpdateItem={onUpdateItem}
      />,
    );

    fireEvent.click(getByRole('button', { name: /แก้ไข Old Title/ }));
    fireEvent.change(getByDisplayValue('Old Title'), { target: { value: 'New Title' } });
    fireEvent.change(getByLabelText(/ย้ายไปบอร์ด/), { target: { value: 'b-other' } });
    fireEvent.click(getByRole('button', { name: 'บันทึก' }));

    expect(onUpdateItem).toHaveBeenCalledWith(
      'i-edit',
      expect.objectContaining({ title: 'New Title', boardId: 'b-other' }),
    );
  });

  it('preserves newlines in quick-add textarea and avoids repeating first line in note body', () => {
    const items: Item[] = [
      {
        id: 'n1',
        boardId: 'b-active',
        type: 'note',
        title: 'Header line',
        content: 'Header line\nLine two\nLine three',
        done: false,
        position: 0,
        createdAt: '2026-12-01T10:00:00Z',
        updatedAt: '2026-12-01T10:00:00Z',
      },
    ];

    const { getByPlaceholderText, getByTestId } = render(
      <BoardDetail
        board={activeBoard}
        allBoards={[activeBoard]}
        items={items}
        onClose={vi.fn()}
        onToggleTask={vi.fn()}
        onDeleteItem={vi.fn()}
        onQuickSave={vi.fn()}
      />,
    );

    const quickAdd = getByPlaceholderText(/วางลิงก์/);
    expect(quickAdd.tagName).toBe('TEXTAREA');

    const body = getByTestId('board-item-content');
    expect(body.textContent).toBe('Line two\nLine three');
  });

  it('shows download button instead of raw base64 for inline files', () => {
    const items: Item[] = [
      {
        id: 'f1',
        boardId: 'b-active',
        type: 'file',
        title: 'notes.zip',
        content: 'data:application/zip;base64,UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==',
        sizeBytes: 22,
        done: false,
        position: 0,
        createdAt: '2026-12-01T10:00:00Z',
        updatedAt: '2026-12-01T10:00:00Z',
      },
    ];

    const { queryByTestId, getByRole } = render(
      <BoardDetail
        board={activeBoard}
        allBoards={[activeBoard]}
        items={items}
        onClose={vi.fn()}
        onToggleTask={vi.fn()}
        onDeleteItem={vi.fn()}
        onQuickSave={vi.fn()}
      />,
    );

    expect(queryByTestId('board-item-content')).toBeNull();
    expect(getByRole('button', { name: /ดาวน์โหลด notes\.zip/ })).toBeTruthy();
  });
});
