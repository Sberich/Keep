import { useEffect } from 'react';

export function useHotkeys(handlers: { onOpenSearch: () => void; onEscape?: () => void }) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handlers.onOpenSearch();
        return;
      }

      if (!isInput && e.key === '/') {
        e.preventDefault();
        handlers.onOpenSearch();
        return;
      }

      if (e.key === 'Escape' && handlers.onEscape) {
        handlers.onEscape();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}
