// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { BoardCover } from './BoardCover';
import type { Board, Item } from '../../lib/types';

afterEach(() => cleanup());

const board: Board = {
  id: 'b-gh',
  title: 'Github',
  icon: 'code',
  color: '#4A6B41',
  status: 'active',
  pinned: false,
  createdAt: '2026-12-18T00:00:00Z',
  updatedAt: '2026-12-18T00:00:00Z',
};

describe('BoardCover rich link preview', () => {
  it('renders link thumbnail, title, and hostname when board has no coverUrl', () => {
    const items: Item[] = [
      {
        id: 'i1',
        boardId: 'b-gh',
        type: 'link',
        title: 'Sberich/Keep: Personal Second Brain',
        url: 'https://github.com/Sberich/Keep',
        thumbUrl: 'https://opengraph.githubassets.com/1/Sberich/Keep',
        done: false,
        position: 0,
        createdAt: '2026-12-18T00:00:00Z',
        updatedAt: '2026-12-18T00:00:00Z',
      },
    ];
    const { getByAltText, getByText } = render(<BoardCover board={board} items={items} />);
    expect(getByAltText('Sberich/Keep: Personal Second Brain')).toBeTruthy();
    expect(getByText('Sberich/Keep: Personal Second Brain')).toBeTruthy();
    expect(getByText('github.com')).toBeTruthy();
  });

  it('renders a link preview card with hostname even without thumbUrl', () => {
    const items: Item[] = [
      {
        id: 'i2',
        boardId: 'b-gh',
        type: 'link',
        title: 'Cloudflare Docs',
        url: 'https://developers.cloudflare.com/d1/',
        done: false,
        position: 0,
        createdAt: '2026-12-18T00:00:00Z',
        updatedAt: '2026-12-18T00:00:00Z',
      },
    ];
    const { getByText } = render(<BoardCover board={board} items={items} />);
    expect(getByText('Cloudflare Docs')).toBeTruthy();
    expect(getByText('developers.cloudflare.com')).toBeTruthy();
  });
});
