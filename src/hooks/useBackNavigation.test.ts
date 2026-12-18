// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useBackNavigation } from './useBackNavigation';

describe('useBackNavigation', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('pushes history state when layer opens and calls onBack on popstate', () => {
    const pushSpy = vi.spyOn(window.history, 'pushState');
    const onBack = vi.fn();

    const { rerender } = renderHook(
      ({ active }) => useBackNavigation(active, onBack),
      { initialProps: { active: false } },
    );

    expect(pushSpy).not.toHaveBeenCalled();

    rerender({ active: true });
    expect(pushSpy).toHaveBeenCalledTimes(1);

    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
