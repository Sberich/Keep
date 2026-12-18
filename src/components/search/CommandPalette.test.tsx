// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { CommandPalette } from './CommandPalette';
import type { Board, Item } from '../../lib/types';

afterEach(() => cleanup());

const boards: Board[] = [
  {
    id: 'b1',
    title: 'Work Project',
    icon: 'briefcase',
    color: '#4A6B41',
    status: 'active',
    pinned: false,
    createdAt: '2026-12-17T00:00:00Z',
    updatedAt: '2026-12-17T00:00:00Z',
  },
  {
    id: 'b2',
    title: 'Travel Plan',
    icon: 'plane',
    color: '#3B82A6',
    status: 'active',
    pinned: false,
    createdAt: '2026-12-17T00:00:00Z',
    updatedAt: '2026-12-17T00:00:00Z',
  },
];

const items: Item[] = [
  {
    id: 'i1',
    boardId: 'b1',
    type: 'link',
    title: 'Cloudflare Docs',
    url: 'https://developers.cloudflare.com',
    done: false,
    position: 0,
    createdAt: '2026-12-17T00:00:00Z',
    updatedAt: '2026-12-17T00:00:00Z',
  },
];

describe('CommandPalette', () => {
  it('shows Boards and Items section labels', () => {
    const { getByText } = render(
      <CommandPalette
        open={true}
        boards={boards}
        items={items}
        onClose={vi.fn()}
        onSelectBoard={vi.fn()}
      />,
    );

    expect(getByText('Boards')).toBeTruthy();
    expect(getByText('Items')).toBeTruthy();
  });

  it('clamps active index and picks last remaining entry on Enter when list shrinks', () => {
    const onSelectBoard = vi.fn();
    const { getByPlaceholderText, rerender } = render(
      <CommandPalette
        open={true}
        boards={boards}
        items={items}
        onClose={vi.fn()}
        onSelectBoard={onSelectBoard}
      />,
    );

    const input = getByPlaceholderText(/พิมพ์คำค้นหา/);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });

    // Shrink list to a single board while query stays unchanged
    rerender(
      <CommandPalette
        open={true}
        boards={[boards[0]]}
        items={[]}
        onClose={vi.fn()}
        onSelectBoard={onSelectBoard}
      />,
    );

    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSelectBoard).toHaveBeenCalledWith('b1');
  });
});
