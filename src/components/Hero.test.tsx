// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { Hero } from './Hero';

afterEach(() => cleanup());

describe('Hero', () => {
  it('renders the 4 stats in a single horizontal row (grid-cols-4)', () => {
    const { container } = render(
      <Hero
        boardsCount={1}
        usedBytes={133}
        completedCount={0}
        storagePct={0}
        onNewBoard={vi.fn()}
      />,
    );

    const statsGrid = container.querySelector('[data-testid="hero-stats"]');
    expect(statsGrid).toBeTruthy();
    expect(statsGrid?.className).toContain('grid-cols-4');
  });
});
